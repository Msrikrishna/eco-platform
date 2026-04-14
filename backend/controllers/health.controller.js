const config = require('../config');

const pkg = require(path.join(__dirname, '..', 'package.json'));

const API_NAME = 'eco-platform-api';

exports.healthz = async (_req, res) => {
  return res.status(200).send({ status: 'ok' });
};

exports.readyz = async (_req, res) => {
  return res.status(200).send({ status: 'ready' });
};


exports.version = async (_req, res) => {
  return res.status(200).json({
    name: API_NAME,
    version: pkg.version || '0.0.0',
    env: config.nodeEnv || process.env.NODE_ENV || 'development',
  });
};
