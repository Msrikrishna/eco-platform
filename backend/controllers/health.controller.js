const path = require('path');
const config = require('../config');
const mockData = require('../services/mockData.service');

const pkg = require(path.join(__dirname, '..', 'package.json'));

const API_NAME = 'eco-platform-api';

exports.healthz = async (_req, res) => {
  return res.status(200).send({ status: 'ok' });
};

exports.readyz = async (_req, res) => {
  const dataCheck = mockData.checkReadiness();
  const checks = {
    dataService: dataCheck.ok
      ? { status: 'ok' }
      : { status: 'error', detail: dataCheck.detail },
  };

  if (!dataCheck.ok) {
    return res.status(503).json({
      status: 'not_ready',
      checks,
    });
  }

  return res.status(200).json({
    status: 'ready',
    checks,
  });
};

exports.version = async (_req, res) => {
  return res.status(200).json({
    name: API_NAME,
    version: pkg.version || '0.0.0',
    env: config.nodeEnv || process.env.NODE_ENV || 'development',
  });
};
