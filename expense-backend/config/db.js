import { Sequelize } from 'sequelize';

// First, connect without a database to create it if needed
const sequelizeAdmin = new Sequelize('mysql', process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'mysql',
  logging: false,
});

export const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: false,
  }
);

export const connectDB = async () => {
  try {
    // Create database if it doesn't exist
    await sequelizeAdmin.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`);
    console.log('✅ Database ensured');

    await sequelize.authenticate();
    console.log('✅ MySQL connected');

    await sequelize.sync();
    console.log('✅ Models synced');

    await sequelizeAdmin.close();
  } catch (error) {
    console.error('❌ DB connection failed:', error);
    process.exit(1);
  }
};
