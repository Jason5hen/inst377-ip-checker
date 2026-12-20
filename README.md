IP Checker

IP Checker shows your public IP address and internet provider. It also checks for a proxy using HackMyIP. Click Check IP to see your approximate location on a map.

Anyone using the app can see saved checks. Click Save check to share the date, city, country, provider and proxy result. The app leaves your IP address and coordinates out of the database.

Target browsers

The site is designed for Chrome, Edge, Firefox and Safari. I tested Chrome, Edge and Firefox on Windows at desktop and phone widths. Safari and real phones still need testing.

[Developer Manual](docs/README.md)

Developer Manual

I started with the Week 13 template. The Express server runs from index.js.
Website files in public/.

The browser uses Fetch in public/check.js to call the server. Leaflet draws the map. Chart.js groups saved checks by proxy result.
Both libraries load from jsDelivr.

Installation

1. Install Node.js 24 and npm. Open a terminal in the folder that contains package.json.
2. Run npm install.
3. Open the SQL Editor in Supabase. Run this code once if you don't already have a checks table.

create table public.checks (
id bigint generated always as identity primary key,
created_at timestamptz not null default now(),
city text,
country text,
isp text,
proxy boolean
);

alter table public.checks enable row level security;
revoke all on public.checks from anon, authenticated;
grant select, insert on public.checks to service_role;

4. Create .env next to index.js. Add your Supabase URL and server secret key as shown below. Keep the key out of Git and public/.

   SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   SUPABASE_KEY=YOUR_SERVER_SECRET_KEY

Running the application

Run npm start and open http://127.0.0.1:3000. Use Ctrl+C to stop the server. Restart it after changing .env.

Only this computer can reach the local server. Use the project folder with vercel.json to deploy on Vercel. Add both environment variables in Vercel first.

API endpoints

GET / — Serves the home page.

GET /scan — Calls HackMyIP and returns the IP, city, country, latitude, longitude, ISP and proxy flag. It does not save the result.

GET /history — Returns saved checks from Supabase, newest first. An empty table returns [].

POST /history — Saves one check and returns the new row with its ID and timestamp.

Send POST /history with Content-Type: application/json. This example uses fictional data.

    {
      "city": "Test City",
      "country": "Test Country",
      "isp": "Example Internet",
      "proxy": false
    }

Send all four fields. Use null for missing values.

- Enter at least one of city, country or isp.
- Each text value must be 1 to 200 characters long. Spaces alone don’t count.
- Set proxy to true, false or null.

Invalid submissions return 400. Database errors return 500. A failed HackMyIP lookup returns 502. On Vercel, a missing visitor IP header returns 400.

Manual testing

There is no automated test suite. Follow these steps to test the app manually.

1. Start the server and check that the navigation opens all three pages.
2. Click Check IP. Look for the results and a map marker. The marker needs coordinates.
3. In Insomnia, send GET /scan using the local server address above. Expect 200 and a JSON response.
4. On a test database, send the example to POST /history. Expect 201. Send {} and expect 400.
5. Send GET /history. Expect 200 with the newest check first.
6. Refresh the Check IP page. Make sure the table and chart count the new check once.

Known issues

Can't find hackmyip.com. Insomnia showed 'Couldn’t resolve host name'. Node.js showed ENOTFOUND. This remains an issue, not sure why this happens.

I tested the lookup with curl and Cloudflare DNS. Then I set Windows to use Cloudflare (1.1.1.1) for hackmyip.com only. The sample lookup for 8.8.8.8 returned 200 in both Insomnia and Node.js. If it works on your computer, leave your DNS settings alone.

- The map shows a rough location. The proxy check can’t tell you if your connection is secure.
- Everyone can see and add saved checks. There are no user accounts.
- an attempt was made to make users accounts but it was too much effort and thus stopped

Roadmap

1. Give each visitor a private history before making the site public.
2. Check that Vercel sends the visitor’s IP to HackMyIP.
3. Test other browsers.
