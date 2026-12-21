//Using wk13 template
//run node and express server. connect to supabase, handle api requests, check incoming data

const express = require("express");
const bodyParser = require("body-parser");
const supabaseClient = require("@supabase/supabase-js");
const dotenv = require("dotenv");

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());

//these come from .env
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get("/", (req, res) => {
  res.sendFile("public/index.html", { root: __dirname });
});

app.use(express.static(__dirname + "/public"));

app.get("/scan", async (req, res) => {
  //don't reuse the last scan if i switch networks
  res.set("Cache-Control", "no-store");
  let url = "https://hackmyip.com/api/ip";

  //on vercel we'd get the server's ip if we used the same url
  if (process.env.VERCEL) {
    const ip = req.headers["x-vercel-forwarded-for"];
    if (!ip) {
      return res
        .status(400)
        .json({ message: "Could not find your IP address." });
    }
    url = "https://hackmyip.com/api/lookup?ip=" + encodeURIComponent(ip);
  }

  try {
    const response = await fetch(url);
    const result = await response.json();
    //hackmyip also tells us if the lookup worked in the json
    if (!response.ok || !result.success) {
      return res
        .status(502)
        .json({ message: "HackMyIP could not look up this address." });
    }

    const data = result.data;
    res.json({
      ip: data.ip,
      city: data.location.city || null,
      country: data.location.country_name || data.location.country || null,
      latitude: data.location.latitude,
      longitude: data.location.longitude,
      isp: data.network.isp || null,
      proxy:
        typeof data.privacy.proxy === "boolean" ? data.privacy.proxy : null,
    });
  } catch (error) {
    res
      .status(502)
      .json({ message: "Could not get a response from HackMyIP." });
  }
});

app.get("/history", async (req, res) => {
  res.set("Cache-Control", "no-store");
  //newest check goes at the top
  const { data, error } = await supabase
    .from("checks")
    .select()
    .order("created_at", { ascending: false });

  if (error) {
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to retrieve your data",
    });
  } else {
    res.json(data);
  }
});

function validText(value) {
  //sometimes the lookup comes back without a city
  if (value === null) return true;
  return (
    typeof value === "string" && value.trim() !== "" && value.length <= 200
  );
}

app.post("/history", async (req, res) => {
  const { city, country, isp, proxy } = req.body || {};
  if (
    (city === null && country === null && isp === null) ||
    !validText(city) ||
    !validText(country) ||
    !validText(isp) ||
    (proxy !== null && typeof proxy !== "boolean")
  ) {
    res.statusCode = 400;
    res.json({
      message:
        "Send city, country, isp and proxy. Use null for unknown values.",
    });
    return;
  }

  //leave the ip and map coordinates out of history
  const { data, error } = await supabase
    .from("checks")
    .insert([{ city, country, isp, proxy }])
    .select();

  if (error) {
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to save your data",
    });
  } else {
    res.status(201).json(data[0]);
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`App is available on port: ${port}`);
});
