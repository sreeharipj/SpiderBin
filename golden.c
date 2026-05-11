#include <stdio.h>
#include <string.h>

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("Usage: %s <secret_key>\n", argv[0]);
        return 1;
    }
    if (strcmp(argv[1], "sp1d3r_0m3ga") == 0) {
        printf("SPDSK-{root_privesc_golden_flag}\n");
    } else {
        printf("Access Denied.\n");
    }
    return 0;
}
