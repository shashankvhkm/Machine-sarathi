const jwt = require('jsonwebtoken');

const TTL_SECONDS = 5 * 60; // short-lived on purpose — limits how long a copied stream link works

function issueStreamToken(userId, videoId) {
  return jwt.sign({ uid: userId, vid: videoId, purpose: 'video-stream' }, process.env.JWT_SECRET, { expiresIn: TTL_SECONDS });
}

function verifyStreamToken(token) {
  const decoded = jwt.verify(token, process.env.JWT_SECRET); // throws if invalid/expired
  if (decoded.purpose !== 'video-stream') throw new Error('Invalid token purpose');
  return decoded;
}

module.exports = { issueStreamToken, verifyStreamToken };