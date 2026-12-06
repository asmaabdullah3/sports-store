# Sports Equipment Online Store

## Project Description

The Sports Equipment Online Store is a database-driven e-commerce website developed as part of the INT424 course project.

The website allows customers to explore sports equipment, search for products, filter products by category, compare prices, add products to a shopping cart, and place orders online.

The system uses Supabase to store product, customer, and order information.

## Main Features

- Responsive home page.
- Sports product catalogue.
- Product details.
- Product search by name.
- Category filtering.
- Price sorting.
- Smart search using price ranges and stock availability.
- Customer registration and login.
- Shopping cart with quantity management.
- Cart storage using localStorage.
- Checkout and order placement.
- Order confirmation.
- Analytics dashboard using Google Sheets.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Supabase Database
- Supabase Authentication
- Supabase REST API
- Google Sheets
- GitHub
- GitHub Pages

## Database Structure

The project uses five main database tables:

1. category : Stores product categories.
2. product : Stores sports equipment information.
3. customers : Stores customer information.
4. orders : Stores customer orders.
5. order_items : Stores the products included in each order.

## Analytics Dashboard

The analytics dashboard presents:

- Total products.
- Total orders.
- Total completed sales.
- Best-selling products.
- Low-stock products.
- Sales and product performance charts.

Google Sheets is used to organize and visualize the analytics data retrieved from Supabase.

## Running the Project

1. Clone or download the GitHub repository.
2. Open the project folder.
3. Configure the Supabase project URL and publishable key in the application JavaScript.
4. Ensure the required database tables and security policies are configured.
5. Open `index.html` using a local development server.

## Project Links

**GitHub Repository:** https://github.com/asmaabdullah3/sports-store

**Live Website:** https://asmaabdullah3.github.io/sports-store/

## Group Members
 
- Asma Abdullah (202220005) : Website Design and Products
- Nour Habab (202210859) : Database and Security
- Fatima Mohammed (202211082) : Login, Cart and Checkout
- Salam Rukaia (202310950) : Analytics, Testing and Deployment

## Academic Information

Course: INT424

Project: Sports Equipment Online Store
