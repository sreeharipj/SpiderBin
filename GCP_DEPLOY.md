# GCP Deployment

This challenge should be deployed on a Compute Engine VM if you want all flags, including the root privilege-escalation path, to work unchanged.

## Why Compute Engine Instead of Cloud Run

Cloud Run is cheaper for light traffic, but it disables privilege escalation and does not support `sudo` or `setuid` binaries. This challenge depends on both for Flag 5.

Use a VM if you want the exact challenge behavior.

## Cheapest Practical Option

As of May 11, 2026, the lowest-cost full-fidelity option on GCP is:

- Machine type: `e2-micro`
- Region: `us-west1`, `us-central1`, or `us-east1`
- Boot disk: `pd-standard`
- Disk size: `10 GB`
- External IP: ephemeral

That aligns with Google's Compute Engine free-tier regions and avoids charges from static IPs and SSD boot disks.

## Create the VM

Example with `gcloud`:

```bash
gcloud compute instances create spiderbin-vm \
  --project=YOUR_PROJECT_ID \
  --zone=us-west1-b \
  --machine-type=e2-micro \
  --network-tier=PREMIUM \
  --maintenance-policy=MIGRATE \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --boot-disk-size=10GB \
  --boot-disk-type=pd-standard \
  --tags=spiderbin,http-server
```

Open port `5000`:

```bash
gcloud compute firewall-rules create spiderbin-5000 \
  --project=YOUR_PROJECT_ID \
  --allow=tcp:5000 \
  --target-tags=spiderbin \
  --source-ranges=0.0.0.0/0
```

## Server Setup

SSH to the VM:

```bash
gcloud compute ssh spiderbin-vm --zone=us-west1-b
```

Install Docker and the Compose plugin:

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl git
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo \"$VERSION_CODENAME\") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker "$USER"
newgrp docker
```

Clone and run:

```bash
git clone git@github.com:sreeharipj/SpiderBin.git
cd SpiderBin
docker compose up --build -d
```

Check status:

```bash
docker compose ps
docker compose logs -f
```

Your challenge will be available at:

```text
http://VM_EXTERNAL_IP:5000
```

## Reset the Challenge

Because the database is mounted as `tmpfs`, restarting the container resets the challenge state:

```bash
docker compose down
docker compose up -d
```

## Keep Credits Safe

- Use `e2-micro` only.
- Use `pd-standard`, not SSD.
- Keep disk at `10 GB`.
- Use an ephemeral external IP, not a reserved static IP.
- Stop the VM when not using it:

```bash
gcloud compute instances stop spiderbin-vm --zone=us-west1-b
```

- Start it again when needed:

```bash
gcloud compute instances start spiderbin-vm --zone=us-west1-b
```

## Optional Hardening For Public Exposure

This is a deliberately vulnerable app. If you expose it publicly:

- Prefer a random high port externally instead of advertising it widely.
- Restrict the firewall source ranges to your testers if possible.
- Delete the VM when the event ends.
