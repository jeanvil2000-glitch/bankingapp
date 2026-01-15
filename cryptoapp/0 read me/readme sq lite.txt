Installation Steps:
Install SQLite dependency:

bash
npm install sqlite3
Start your server:

bash
npm start
What this adds:
SQLite Database: Creates a users.db file in your project directory

Persistent Storage: User data is saved to disk and persists after server restarts

Database Schema: Users table with proper fields and constraints

Default Users: Automatically creates the 3 test users if the database is empty

Error Handling: Proper database error handling

Additional Endpoint: /users route to view all users (for testing)

How it works:
Database File: users.db (created automatically in your project folder)

Table Structure:

id (auto-incrementing primary key)

username (unique)

password

email (unique)

first_name

last_name

phone

address

created_at (timestamp)

To view your database:
You can use SQLite browser tools like:

DB Browser for SQLite (GUI)

SQLite CLI: sqlite3 users.db then .tables and SELECT * FROM users;

Now when users create accounts, their information will be permanently stored in the SQLite database and will persist even after server restarts!