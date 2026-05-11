function buildQuery(query = {}) {
    const parsed = {};

    Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined) {
            parsed[key] = value;
        }
    });

    return parsed;
}

function createResponse(resolve) {
    const headers = {};
    const response = {
        statusCode: 200,
        body: undefined,
        text: '',
        headers,
        finished: false,
        locals: {},
        status(code) {
            this.statusCode = code;
            return this;
        },
        set(field, value) {
            headers[String(field).toLowerCase()] = value;
            return this;
        },
        setHeader(field, value) {
            headers[String(field).toLowerCase()] = value;
        },
        getHeader(field) {
            return headers[String(field).toLowerCase()];
        },
        json(payload) {
            this.setHeader('content-type', 'application/json; charset=utf-8');
            this.body = payload;
            this.text = JSON.stringify(payload);
            this.finished = true;
            resolve(this);
            return this;
        },
        send(payload) {
            if (typeof payload === 'object' && payload !== null && !Buffer.isBuffer(payload)) {
                return this.json(payload);
            }

            this.body = payload;
            this.text = Buffer.isBuffer(payload) ? payload.toString('utf8') : String(payload);
            this.finished = true;
            resolve(this);
            return this;
        },
        end(payload = '') {
            if (payload && !this.finished) {
                this.send(payload);
                return this;
            }

            this.finished = true;
            resolve(this);
            return this;
        }
    };

    return response;
}

function findRouteLayer(app, method, path) {
    const lowerMethod = method.toLowerCase();

    return app._router.stack.find((layer) => {
        if (!layer.route || !layer.route.methods[lowerMethod]) {
            return false;
        }

        return layer.match(path);
    });
}

async function runHandlers(handlers, req, res) {
    let index = 0;

    const dispatch = async (err) => {
        if (err) {
            throw err;
        }

        if (res.finished || index >= handlers.length) {
            return;
        }

        const handler = handlers[index++];
        if (handler.length >= 3) {
            await new Promise((resolve, reject) => {
                try {
                    handler(req, res, (nextErr) => {
                        if (nextErr) {
                            reject(nextErr);
                            return;
                        }

                        resolve(dispatch());
                    });
                } catch (caughtErr) {
                    reject(caughtErr);
                }
            });
            return;
        }

        await handler(req, res);
        if (!res.finished) {
            await dispatch();
        }
    };

    await dispatch();
}

async function invoke(app, options = {}) {
    const {
        method = 'GET',
        path = '/',
        headers = {},
        body = undefined,
        query = {},
        remoteAddress = '127.0.0.1'
    } = options;

    const routeLayer = findRouteLayer(app, method, path);
    if (!routeLayer) {
        throw new Error(`No route matches ${method} ${path}`);
    }

    return new Promise((resolve, reject) => {
        const req = {
            method,
            path,
            url: path,
            originalUrl: path,
            params: routeLayer.params || {},
            query: buildQuery(query),
            body,
            headers: Object.fromEntries(
                Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value])
            ),
            get(name) {
                return this.headers[String(name).toLowerCase()];
            },
            header(name) {
                return this.get(name);
            },
            socket: { remoteAddress },
            connection: { remoteAddress },
            app
        };

        const res = createResponse(resolve);

        runHandlers(routeLayer.route.stack.map((layer) => layer.handle), req, res)
            .then(() => {
                if (!res.finished) {
                    resolve(res);
                }
            })
            .catch(reject);
    });
}

function bearer(token) {
    return { authorization: `Bearer ${token}` };
}

module.exports = {
    invoke,
    bearer
};
