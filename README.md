Local API Testing:

On the development network, the default DNS servers couldn't find `hackmyip.com`.
Insomnia showed `Couldn't resolve host name` and Node.js returned `ENOTFOUND`.

For the test, we used Cloudflare DNS (`1.1.1.1`) to look up the hostname and
gave that address to curl for one HTTPS request. HackMyIP returned HTTP 200
for the sample IP `8.8.8.8`.
