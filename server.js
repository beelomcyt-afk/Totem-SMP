require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
app.use(express.json({ limit: "30kb" }));
app.use(express.static(path.join(__dirname, "public")));

const allowedTypes = new Set([
  "Vidéo spéciale Totem",
  "Candidature écrite",
  "Vidéo destinée à un autre SMP",
  "Vidéo générale"
]);

app.post("/api/applications", async (req, res) => {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!webhook) return res.status(503).json({ error: "Les candidatures ne sont pas encore configurées." });

  const { minecraft, discord, age, type, motivation, video, availability } = req.body || {};
  if (![minecraft, discord, age, type, motivation].every(v => typeof v === "string" && v.trim())) {
    return res.status(400).json({ error: "Merci de remplir tous les champs obligatoires." });
  }
  if (!allowedTypes.has(type)) return res.status(400).json({ error: "Type de candidature invalide." });
  if (minecraft.length > 32 || discord.length > 80 || motivation.length > 1800 ||
      (video || "").length > 500 || (availability || "").length > 300) {
    return res.status(400).json({ error: "Un champ dépasse la longueur autorisée." });
  }
  if (!/^\d{1,2}$/.test(age.trim()) || Number(age) < 13 || Number(age) > 99) {
    return res.status(400).json({ error: "L'âge indiqué doit être valide (13 ans minimum)." });
  }
  if (type !== "Candidature écrite" && !/^https:\/\/\S+/i.test(video || "")) {
    return res.status(400).json({ error: "Ajoute un lien HTTPS vers ta vidéo." });
  }

  const chance = {
    "Vidéo spéciale Totem": "85 %",
    "Candidature écrite": "60 %",
    "Vidéo destinée à un autre SMP": "20 % — montage exceptionnel attendu",
    "Vidéo générale": "50 %"
  }[type];

  const safe = s => String(s || "Non renseigné").replace(/@/g, "@\u200b");
  const payload = {
    username: "Totem SMP • Candidatures",
    embeds: [{
      title: "🌟 Nouvelle candidature — Totem SMP",
      color: 0xF5A623,
      fields: [
        { name: "Pseudo Minecraft", value: safe(minecraft), inline: true },
        { name: "Discord", value: safe(discord), inline: true },
        { name: "Âge", value: safe(age), inline: true },
        { name: "Type", value: safe(type), inline: false },
        { name: "Chance indicative", value: chance, inline: true },
        { name: "Disponibilités", value: safe(availability), inline: true },
        { name: "Motivation", value: safe(motivation), inline: false },
        ...(video ? [{ name: "Lien vidéo", value: safe(video), inline: false }] : [])
      ],
      footer: { text: "Totem SMP • Nouvelle candidature à examiner" },
      timestamp: new Date().toISOString()
    }]
  };

  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      console.error("Discord webhook error:", response.status);
      return res.status(502).json({ error: "Discord n'a pas pu recevoir la candidature. Réessaie plus tard." });
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("Submission error:", err.message);
    res.status(502).json({ error: "Impossible de contacter Discord pour le moment." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Totem SMP site running on http://localhost:${port}`));
