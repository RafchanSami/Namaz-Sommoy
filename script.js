const azan = document.getElementById("azan");
let timings = {};

// Welcome message
document.addEventListener("DOMContentLoaded", () => {
  const name = localStorage.getItem("username");
  const welcome = document.getElementById("welcome");
  if (name && welcome) {
    welcome.innerText = `আসসালামু আলাইকুম, ${name}`;
  }
});

function getTimings() {
  const city = document.getElementById("city").value;

  fetch(`https://api.aladhan.com/v1/timingsByCity?city=${city}&country=Bangladesh&method=1`)
    .then(res => res.json())
    .then(data => {
      timings = data.data.timings;
      showTimes();
      requestNotification();
    });
}

function showTimes() {
  const list = document.getElementById("times");
  list.innerHTML = "";

  const namaz = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];

  namaz.forEach(n => {
    const li = document.createElement("li");
    li.innerHTML = `<b>${n}</b> : ${to12Hour(timings[n])}`;
    list.appendChild(li);
  });
}

// 24 hour → 12 hour format
function to12Hour(time) {
  let [hour, minute] = time.split(":");
  hour = parseInt(hour);

  let ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  hour = hour === 0 ? 12 : hour;

  return `${hour}:${minute} ${ampm}`;
}

function requestNotification() {
  if (Notification.permission !== "granted") {
    Notification.requestPermission();
  }
}

// প্রতি মিনিটে নামাজের সময় চেক
setInterval(() => {
  if (!timings.Fajr) return;

  const now = new Date();
  const current =
    now.getHours().toString().padStart(2, "0") +
    ":" +
    now.getMinutes().toString().padStart(2, "0");

  ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"].forEach(n => {
    if (current === timings[n].slice(0, 5)) {
      azan.play();
      new Notification(`🕌 ${n} এর সময় হয়েছে`, {
        body: "নামাজের জন্য প্রস্তুত হন"
      });
    }
  });
}, 60000);

function getQibla() {
  if (!navigator.geolocation) {
    alert("আপনার ব্রাউজার Location সাপোর্ট করে না");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      fetch(`https://api.aladhan.com/v1/qibla/${lat}/${lon}`)
        .then(res => res.json())
        .then(data => {
          document.getElementById("qibla").innerText =
            `কিবলা দিক: ${data.data.direction.toFixed(2)}° (উত্তর থেকে)`;
        })
        .catch(() => {
          alert("কিবলা তথ্য আনা যায়নি");
        });
    },
    () => {
      alert("Location permission allow করতে হবে");
    }
  );
}

function getRamadan() {
  const city = document.getElementById("city").value;

  fetch(`https://api.aladhan.com/v1/timingsByCity?city=${city}&country=Bangladesh&method=1`)
    .then(res => res.json())
    .then(data => {
      const t = data.data.timings;

      // Sehri = Fajr এর আগে
      const sehri = to12Hour(t.Fajr);
      const iftar = to12Hour(t.Maghrib);

      document.getElementById("ramadan").innerText =
        `সেহরি শেষ: ${sehri} | ইফতার: ${iftar}`;
    })
    .catch(() => {
      alert("রমজান সময় আনা যায়নি");
    });
}

