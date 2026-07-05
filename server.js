const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const configPath = path.join(__dirname, 'config.js');

function getConfig() {
  delete require.cache[require.resolve('./config')];
  return require('./config');
}

function writeConfig(newConfig) {
  const content = `// ==================== CONFIG UTAMA ====================
// Pengaturan bot Discord dan Rich Presence

module.exports = ${JSON.stringify(newConfig, null, 2)};
`;
  fs.writeFileSync(configPath, content, 'utf-8');
  delete require.cache[require.resolve('./config')];
}

function deepMerge(target, source) {
  const result = { ...target };
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}

// ==================== ROOT ====================

// ==================== ROOT (serve web dashboard) ====================
// index.html is served automatically by express.static('public')

// ==================== TOKEN ====================

app.get('/api/token', (req, res) => {
  try {
    const config = getConfig();
    const t = config.token;
    res.json({ success: true, data: { token: t.substring(0, 10) + '...' + t.substring(t.length - 5), length: t.length } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/token', (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ success: false, error: 'Token is required' });
    const config = getConfig();
    config.token = token;
    writeConfig(config);
    res.json({ success: true, message: 'Token updated', data: { token: token.substring(0, 10) + '...' + token.substring(token.length - 5) } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== CONFIG ====================

app.get('/api/config', (req, res) => {
  try {
    const config = getConfig();
    const safe = JSON.parse(JSON.stringify(config));
    if (safe.token) safe.token = safe.token.substring(0, 10) + '...' + safe.token.substring(safe.token.length - 5);
    res.json({ success: true, data: safe });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/config/raw', (req, res) => {
  try {
    res.json({ success: true, data: getConfig() });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/config', (req, res) => {
  try {
    const merged = deepMerge(getConfig(), req.body);
    writeConfig(merged);
    res.json({ success: true, message: 'Config updated', data: merged });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== HELPER: buat CRUD endpoints untuk section ====================

function createSectionEndpoints(basePath, sectionName) {
  // GET /api/:sectionName
  app.get(`/api/${basePath}`, (req, res) => {
    try {
      const config = getConfig();
      if (!(sectionName in config)) return res.status(404).json({ success: false, error: `Section '${sectionName}' not found` });
      res.json({ success: true, data: config[sectionName] });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // PUT /api/:sectionName
  app.put(`/api/${basePath}`, (req, res) => {
    try {
      const config = getConfig();
      if (!(sectionName in config)) return res.status(404).json({ success: false, error: `Section '${sectionName}' not found` });
      const updateData = req.body;
      if (typeof config[sectionName] === 'object' && !Array.isArray(config[sectionName])) {
        config[sectionName] = { ...config[sectionName], ...updateData };
      } else {
        config[sectionName] = updateData;
      }
      writeConfig(config);
      res.json({ success: true, message: `'${sectionName}' updated`, data: config[sectionName] });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
}

function createFieldEndpoints(basePath, sectionName, fieldName) {
  const fullPath = `/api/${basePath}/${fieldName}`;

  // GET
  app.get(fullPath, (req, res) => {
    try {
      const config = getConfig();
      if (!(sectionName in config)) return res.status(404).json({ success: false, error: `Section '${sectionName}' not found` });
      const section = config[sectionName];
      if (!(fieldName in section)) return res.status(404).json({ success: false, error: `Field '${fieldName}' not found in '${sectionName}'` });
      res.json({ success: true, data: { [fieldName]: section[fieldName] } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // PUT
  app.put(fullPath, (req, res) => {
    try {
      const config = getConfig();
      if (!(sectionName in config)) return res.status(404).json({ success: false, error: `Section '${sectionName}' not found` });
      const { value } = req.body;
      if (value === undefined) return res.status(400).json({ success: false, error: 'Field "value" is required' });
      config[sectionName][fieldName] = value;
      writeConfig(config);
      res.json({ success: true, message: `'${sectionName}.${fieldName}' updated`, data: { [fieldName]: config[sectionName][fieldName] } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
}

function createSubFieldEndpoints(basePath, sectionName, subName, fieldName) {
  const fullPath = `/api/${basePath}/${subName}/${fieldName}`;

  app.get(fullPath, (req, res) => {
    try {
      const config = getConfig();
      if (!(sectionName in config)) return res.status(404).json({ success: false, error: `Section '${sectionName}' not found` });
      const section = config[sectionName];
      if (!(subName in section)) return res.status(404).json({ success: false, error: `Sub '${subName}' not found in '${sectionName}'` });
      const sub = section[subName];
      if (!(fieldName in sub)) return res.status(404).json({ success: false, error: `Field '${fieldName}' not found in '${sectionName}.${subName}'` });
      res.json({ success: true, data: { [fieldName]: sub[fieldName] } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.put(fullPath, (req, res) => {
    try {
      const config = getConfig();
      if (!(sectionName in config)) return res.status(404).json({ success: false, error: `Section '${sectionName}' not found` });
      const { value } = req.body;
      if (value === undefined) return res.status(400).json({ success: false, error: 'Field "value" is required' });
      config[sectionName][subName][fieldName] = value;
      writeConfig(config);
      res.json({ success: true, message: `'${sectionName}.${subName}.${fieldName}' updated`, data: { [fieldName]: config[sectionName][subName][fieldName] } });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
}

// ==================== RICH PRESENCE ====================

createSectionEndpoints('richPresence', 'richPresence');
createFieldEndpoints('richPresence', 'richPresence', 'applicationId');
createFieldEndpoints('richPresence', 'richPresence', 'startTimeMinutesBefore');

// Images sub-section
createFieldEndpoints('richPresence', 'richPresence', 'images'); // GET/PUT whole images object
createSubFieldEndpoints('richPresence', 'richPresence', 'images', 'largeImage');
createSubFieldEndpoints('richPresence', 'richPresence', 'images', 'largeText');
createSubFieldEndpoints('richPresence', 'richPresence', 'images', 'smallImage');
createSubFieldEndpoints('richPresence', 'richPresence', 'images', 'smallText');

// Status sub-section
createFieldEndpoints('richPresence', 'richPresence', 'status'); // GET/PUT whole status object
createSubFieldEndpoints('richPresence', 'richPresence', 'status', 'type');
createSubFieldEndpoints('richPresence', 'richPresence', 'status', 'url');
createSubFieldEndpoints('richPresence', 'richPresence', 'status', 'state');
createSubFieldEndpoints('richPresence', 'richPresence', 'status', 'name');
createSubFieldEndpoints('richPresence', 'richPresence', 'status', 'details');
createSubFieldEndpoints('richPresence', 'richPresence', 'status', 'platform');

// Party sub-section
createFieldEndpoints('richPresence', 'richPresence', 'party'); // GET/PUT whole party object
createSubFieldEndpoints('richPresence', 'richPresence', 'party', 'max');
createSubFieldEndpoints('richPresence', 'richPresence', 'party', 'current');

// ==================== BUTTONS (khusus) ====================

app.get('/api/richPresence/buttons', (req, res) => {
  try {
    res.json({ success: true, data: getConfig().richPresence.buttons });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/richPresence/buttons', (req, res) => {
  try {
    const buttons = req.body;
    if (!Array.isArray(buttons)) return res.status(400).json({ success: false, error: 'Must be an array' });
    const config = getConfig();
    config.richPresence.buttons = buttons;
    writeConfig(config);
    res.json({ success: true, message: 'Buttons replaced', data: config.richPresence.buttons });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/richPresence/buttons', (req, res) => {
  try {
    const { label, url } = req.body;
    if (!label || !url) return res.status(400).json({ success: false, error: 'label and url required' });
    const config = getConfig();
    config.richPresence.buttons.push({ label, url });
    writeConfig(config);
    res.json({ success: true, message: 'Button added', data: config.richPresence.buttons });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/richPresence/buttons/:index', (req, res) => {
  try {
    const idx = parseInt(req.params.index);
    const config = getConfig();
    if (isNaN(idx) || idx < 0 || idx >= config.richPresence.buttons.length) {
      return res.status(404).json({ success: false, error: `Index ${idx} not found` });
    }
    const removed = config.richPresence.buttons.splice(idx, 1);
    writeConfig(config);
    res.json({ success: true, message: 'Button removed', data: removed[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update button label/url by index
app.put('/api/richPresence/buttons/:index/label', (req, res) => {
  try {
    const idx = parseInt(req.params.index);
    const { value } = req.body;
    if (value === undefined) return res.status(400).json({ success: false, error: 'value required' });
    const config = getConfig();
    if (isNaN(idx) || idx < 0 || idx >= config.richPresence.buttons.length) {
      return res.status(404).json({ success: false, error: `Index ${idx} not found` });
    }
    config.richPresence.buttons[idx].label = value;
    writeConfig(config);
    res.json({ success: true, message: 'Button label updated', data: config.richPresence.buttons[idx] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/richPresence/buttons/:index/url', (req, res) => {
  try {
    const idx = parseInt(req.params.index);
    const { value } = req.body;
    if (value === undefined) return res.status(400).json({ success: false, error: 'value required' });
    const config = getConfig();
    if (isNaN(idx) || idx < 0 || idx >= config.richPresence.buttons.length) {
      return res.status(404).json({ success: false, error: `Index ${idx} not found` });
    }
    config.richPresence.buttons[idx].url = value;
    writeConfig(config);
    res.json({ success: true, message: 'Button url updated', data: config.richPresence.buttons[idx] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== CUSTOM STATUS ====================

createSectionEndpoints('customStatus', 'customStatus');
createFieldEndpoints('customStatus', 'customStatus', 'emoji');
createFieldEndpoints('customStatus', 'customStatus', 'state');

// ==================== SPOTIFY ====================

createSectionEndpoints('spotify', 'spotify');
createFieldEndpoints('spotify', 'spotify', 'largeImage');
createFieldEndpoints('spotify', 'spotify', 'smallImage');
createFieldEndpoints('spotify', 'spotify', 'albumName');
createFieldEndpoints('spotify', 'spotify', 'artistName');
createFieldEndpoints('spotify', 'spotify', 'songName');
createFieldEndpoints('spotify', 'spotify', 'songId');
createFieldEndpoints('spotify', 'spotify', 'albumId');
createFieldEndpoints('spotify', 'spotify', 'artistIds');
createFieldEndpoints('spotify', 'spotify', 'durationSeconds');

// ==================== RESTART ====================

app.post('/api/restart', (req, res) => {
  try {
    const { restartBot } = require('./index');
    if (typeof restartBot === 'function') {
      restartBot();
      res.json({ success: true, message: 'Bot restart initiated' });
    } else {
      res.status(500).json({ success: false, error: 'Restart function not available' });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== START ====================

const { setupBot } = require('./index');

console.log('🤖 Starting Discord bot...');
setupBot();

app.listen(PORT, () => {
  console.log(`✓ API Server running on http://localhost:${PORT}`);
  console.log(`✓ All config fields have dedicated endpoints`);
});

module.exports = app;