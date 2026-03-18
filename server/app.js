const express = require('express');
const { engine } = require('express-handlebars');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();

app.engine('hbs', engine({ extname: '.hbs', defaultLayout: false }));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, '../public')));

const db = mysql.createPool({
  host: '127.0.0.1',
  port: 3307,
  user: 'root',
  password: 'root',
  database: 'sakila'
});

app.get('/', async (req, res) => {
  const [movies] = await db.query('SELECT film_id, title, release_year FROM film LIMIT 5');
  const [categories] = await db.query('SELECT name FROM category LIMIT 5');
  res.render('index', { movies, categories });
});

app.get('/movies', async (req, res) => {
  const [movies] = await db.query(`
    SELECT f.film_id, f.title, f.release_year, f.description,
           GROUP_CONCAT(CONCAT(a.first_name, ' ', a.last_name) SEPARATOR ', ') AS actors
    FROM film f
    LEFT JOIN film_actor fa ON f.film_id = fa.film_id
    LEFT JOIN actor a ON fa.actor_id = a.actor_id
    GROUP BY f.film_id LIMIT 15
  `);
  res.render('movies', { movies });
});

app.get('/customers', async (req, res) => {
  const [customers] = await db.query('SELECT customer_id, first_name, last_name, email FROM customer LIMIT 25');
  for (let c of customers) {
    const [rentals] = await db.query(
      'SELECT rental_id, rental_date FROM rental WHERE customer_id = ? LIMIT 5', [c.customer_id]
    );
    c.rentals = rentals;
  }
  res.render('customers', { customers });
});

app.listen(3000, () => console.log('Servidor a http://localhost:3000'));