const canvas = document.getElementById("canvas") || document.createElement("canvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById("startBtn");

let capturedPhotos = [];

// Access camera and apply same stream to all 4 videos
navigator.mediaDevices.getUserMedia({ video: true, audio: false })
  .then(stream => {
    document.getElementById('cam1').srcObject = stream;
    document.getElementById('cam2').srcObject = stream;
    document.getElementById('cam3').srcObject = stream;
    document.getElementById('cam4').srcObject = stream;
  })
  .catch(err => console.error('Error accessing camera: ', err));

startBtn.addEventListener('click', startPhotobooth);

function startPhotobooth() {
  startBtn.disabled = true;

  const order = ['cam1', 'cam2', 'cam3', 'cam4'];
  let current = 0;

  function countdownAndCapture() {
    const video = document.getElementById(order[current]);
    const overlay = video.parentElement.querySelector('.countdown-overlay');

    let count = 3;
    overlay.style.display = 'block';
    overlay.textContent = count;

    const countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        overlay.textContent = count;
      } else {
        clearInterval(countdownInterval);
        overlay.style.display = 'none';

        // Capture video frame
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imgData = canvas.toDataURL('image/png');
        capturedPhotos.push(imgData);

        // Overlay frozen image inside video box
        const frozen = document.createElement('img');
        frozen.src = imgData;
        frozen.style.position = 'absolute';
        frozen.style.top = 0;
        frozen.style.left = 0;
        frozen.style.width = '100%';
        frozen.style.height = '100%';
        frozen.style.objectFit = 'cover';
        video.parentElement.appendChild(frozen);

        current++;
        if (current < order.length) {
          countdownAndCapture(); // next video
        } else {
          // Store photos in sessionStorage and redirect
          sessionStorage.setItem('photos', JSON.stringify(capturedPhotos));
          setTimeout(() => window.location.href = 'result.html', 1000);
        }
      }
    }, 1000);
  }

  countdownAndCapture();
}
