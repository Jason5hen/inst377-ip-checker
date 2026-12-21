Developer Manual

I started with the Week 13 template. The Express server runs from index.js.
The HTML, CSS and browser JavaScript are in public/.

The browser uses Fetch in public/check.js to call the server.
Leaflet draws the map.
Chart.js groups saved checks by proxy result.
Both libraries load from jsDelivr. I also used a few CSS stylings we didn't cover in class.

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

Run npm start and open http://127.0.0.1:3000. Restart it after changing .env.

Only this computer can reach the local server. Use the project folder with vercel.json to deploy on Vercel. Add both environment variables in Vercel first.

API endpoints

GET / — Serves the home page.

GET /scan — Calls HackMyIP and returns the IP, city, country, latitude, longitude, ISP and proxy flag. Click Save check if you want to keep the result.

GET /history — Returns saved checks from Supabase, newest first.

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

Error codes

- 400 means the submitted data is invalid or Vercel didn't send the visitor's IP.
- 500 means there was a database error.
- 502 means the HackMyIP lookup failed.

Manual testing

I tested the app manually. There’s no automated test suite in this repo.

1. Start the server and check that the navigation opens all three pages.
2. Open the Check IP page and click Check IP. You should see the results and a map marker if the lookup returns coordinates.
3. In Insomnia, send GET /scan using the local server address above. Expect 200 and a JSON response.
4. On a test database, send the example to POST /history. Expect 201. Then send {} and expect 400.
5. Send GET /history. Expect 200 with the newest check first.
6. Refresh the Check IP page. Make sure the table and chart count the new check once.

Known issues

I ran into a DNS issue on Windows while testing HackMyIP. Node.js gave me an ENOTFOUND error. Windows will use Cloudflare DNS (1.1.1.1) just for hackmyip.com. After that, the lookup for 8.8.8.8 worked in both Insomnia and Node.js.

- The map only gives you a rough location.
- The proxy check can't tell you if your connection is secure.
- Everyone can see and add saved checks. I started working on user accounts but didn't finish that part.

Roadmap

The first thing I'd like to add is private history so people can keep their checks to themselves. After that, I'd add a way to delete your own checks. I'd also like to test the site in Safari and on actual phones.
