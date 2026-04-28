const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname + '/public'));

// 读取数据
function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('读取数据失败:', e);
  }
  return { classes: {} };
}

// 保存数据
function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (e) {
    console.error('保存数据失败:', e);
    return false;
  }
}

// 获取所有数据
app.get('/api/data', (req, res) => {
  const data = loadData();
  res.json(data);
});

// 保存所有数据
app.post('/api/data', (req, res) => {
  const newData = req.body;
  if (saveData(newData)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false, message: '保存失败' });
  }
});

// 更新班级
app.post('/api/classes', (req, res) => {
  const { name } = req.body;
  const data = loadData();
  const classId = 'class_' + Date.now();
  data.classes[classId] = { name, students: {} };
  
  if (saveData(data)) {
    res.json({ success: true, classId });
  } else {
    res.status(500).json({ success: false });
  }
});

// 删除班级
app.delete('/api/classes/:classId', (req, res) => {
  const { classId } = req.params;
  const data = loadData();
  delete data.classes[classId];
  
  if (saveData(data)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
});

// 添加/更新学生
app.post('/api/classes/:classId/students', (req, res) => {
  const { classId } = req.params;
  const { name, avatar, studentId } = req.body;
  const data = loadData();
  
  if (!data.classes[classId]) {
    return res.status(404).json({ success: false, message: '班级不存在' });
  }
  
  if (!data.classes[classId].students) {
    data.classes[classId].students = {};
  }
  
  const id = studentId || 'student_' + Date.now();
  data.classes[classId].students[id] = { name, avatar, points: data.classes[classId].students[id]?.points || 0 };
  
  if (saveData(data)) {
    res.json({ success: true, studentId: id });
  } else {
    res.status(500).json({ success: false });
  }
});

// 删除学生
app.delete('/api/classes/:classId/students/:studentId', (req, res) => {
  const { classId, studentId } = req.params;
  const data = loadData();
  
  if (data.classes[classId]?.students) {
    delete data.classes[classId].students[studentId];
  }
  
  if (saveData(data)) {
    res.json({ success: true });
  } else {
    res.status(500).json({ success: false });
  }
});

// 更新积分
app.post('/api/classes/:classId/students/:studentId/points', (req, res) => {
  const { classId, studentId } = req.params;
  const { delta } = req.body;
  const data = loadData();
  
  if (data.classes[classId]?.students?.[studentId]) {
    data.classes[classId].students[studentId].points = (data.classes[classId].students[studentId].points || 0) + delta;
    if (data.classes[classId].students[studentId].points < 0) {
      data.classes[classId].students[studentId].points = 0;
    }
    
    if (saveData(data)) {
      res.json({ success: true, points: data.classes[classId].students[studentId].points });
    } else {
      res.status(500).json({ success: false });
    }
  } else {
    res.status(404).json({ success: false, message: '学生不存在' });
  }
});

app.listen(PORT, () => {
  console.log(`班级积分服务器运行在 http://localhost:${PORT}`);
});