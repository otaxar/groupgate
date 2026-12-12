module.exports = {
  mongo: {
    host: process.env.MONGODB_HOST || '127.0.0.1',
    port: Number(process.env.MONGODB_PORT) || 27017,
    database: process.env.MONGODB_DATABASE || 'alt-lb',
    name: 'mongo',
    connector: 'mongodb'
  }
};
