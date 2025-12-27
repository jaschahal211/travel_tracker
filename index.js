import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import dotenv from "dotenv"
dotenv.config()

const app = express();
const port = 3000;

const db = new pg.Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: 5432,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

// GET home page
app.get("/", async (req, res) => {
  const result = await db.query("SELECT country_code FROM visited_countries");
  let countries = [];
  result.rows.forEach((country) => {
    countries.push(country.country_code);
  });
  console.log(result.rows);
  res.render("index.ejs", { countries: countries, total: countries.length });
});
app.post("/add", async (req, res) => {
  try {
    const country = req.body.country;

    const result = await db.query(
      "SELECT country_code FROM countries WHERE country_name = $1",
      [country]
    );

    if (result.rows.length === 0) {
      console.log("Country does not exist");
      return res.redirect("/");
    }

    const countrycode = result.rows[0].country_code;

    await db.query(
      "INSERT INTO visited_countries (country_code) VALUES ($1)",
      [countrycode]
    );

    res.redirect("/");
  } catch (err) {
    console.log("Error inserting — maybe already added or DB error");
    console.error(err);
    res.redirect("/");
  }
});


app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
