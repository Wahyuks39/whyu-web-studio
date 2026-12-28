import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';

const app = express();
app.use(express.json());
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/order', async (req, res) => {
  const { name, whatsapp, service, budget, deadline, description } = req.body;

  if (!name || !whatsapp || !service || !description) {
    return res.status(400).json({
      success: false,
      message: 'Mohon lengkapi data pesanan.'
    });
  }

  const order = {
    orderId: 'WHYU-' + Date.now().toString().slice(-7),
    name, whatsapp, service,
    budget: budget || 'Belum ditentukan',
    deadline: deadline || 'Fleksibel',
    description,
    createdAt: new Date().toLocaleString('id-ID')
  };

  try {
    const response = await fetch(`${process.env.ORDER_BRIDGE_URL}/order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.ORDER_BRIDGE_TOKEN}`
      },
      body: JSON.stringify(order)
    });

    if (!response.ok) throw new Error('WhatsApp bridge gagal');

    res.json({
      success: true,
      orderId: order.orderId,
      message: 'Pesanan berhasil dikirim!'
    });
  } catch (error) {
    console.error(error.message);
    res.status(503).json({
      success: false,
      message: 'Notifikasi belum terkirim. Silakan coba lagi.'
    });
  }
});

app.listen(3000, () => {
  console.log('WHYU ORDER SYSTEM aktif di port 3000');
});
