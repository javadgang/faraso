
import { FFmpeg } from "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/esm/index.js";
import { toBlobURL } from "https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.2/dist/esm/index.js";

const $ = id => document.getElementById(id);

const formats = [
  {
    category: "ویدیو",
    items: [
      ["MP4", "فرمت رایج و مناسب برای پخش در بیشتر دستگاه‌ها."],
      ["MKV", "قالبی مناسب برای نگهداری ویدیو و چندین صدا و زیرنویس."],
      ["AVI", "فرمت قدیمی و شناخته‌شده ویدیویی."],
      ["MOV", "فرمت ویدیویی مورد استفاده در محصولات اپل."],
      ["WEBM", "فرمت مناسب برای ویدیوهای اینترنتی."],
      ["FLV", "فرمت قدیمی ویدیوهای آنلاین."],
      ["MPEG", "خانواده‌ای از فرمت‌های ویدیویی."],
      ["3GP", "فرمت ویدیویی مخصوص دستگاه‌های قدیمی موبایل."]
    ]
  },
  {
    category: "صوت",
    items: [
      ["MP3", "فرمت صوتی فشرده و بسیار رایج."],
      ["WAV", "فرمت صوتی با کیفیت بالا و معمولاً بدون فشرده‌سازی."],
      ["AAC", "فرمت صوتی فشرده با کیفیت مناسب."],
      ["FLAC", "فرمت صوتی بدون افت کیفیت."],
      ["OGG", "قالب صوتی آزاد و فشرده."],
      ["M4A", "قالب رایج برای فایل‌های صوتی."],
      ["WMA", "فرمت صوتی شرکت مایکروسافت."],
      ["OPUS", "فرمت صوتی مناسب ارتباطات اینترنتی."]
    ]
  },
  {
    category: "تصویر",
    items: [
      ["JPG", "فرمت فشرده و رایج عکس."],
      ["PNG", "فرمت تصویر با پشتیبانی از شفافیت."],
      ["WEBP", "فرمت تصویری مناسب وب با حجم کم."],
      ["GIF", "فرمت تصویر متحرک."],
      ["BMP", "فرمت تصویری بیت‌مپ."],
      ["TIFF", "فرمت مناسب تصاویر با کیفیت بالا."],
      ["SVG", "فرمت تصویر برداری."],
      ["ICO", "فرمت آیکون."],
      ["AVIF", "فرمت تصویری جدید با فشرده‌سازی مناسب."]
    ]
  },
  {
    category: "اسناد",
    items: [
      ["PDF", "فرمت مناسب برای نمایش و اشتراک‌گذاری اسناد."],
      ["DOCX", "فرمت سند جدید Microsoft Word."],
      ["DOC", "فرمت قدیمی Word."],
      ["TXT", "فایل متنی ساده."],
      ["RTF", "فرمت متنی با قابلیت نگهداری قالب‌بندی."],
      ["ODT", "فرمت سند آزاد."],
      ["HTML", "فرمت صفحات وب."],
      ["EPUB", "فرمت کتاب الکترونیکی."]
    ]
  },
  {
    category: "فشرده‌سازی",
    items: [
      ["ZIP", "فرمت رایج فشرده‌سازی فایل‌ها."],
      ["RAR", "فرمت فشرده‌سازی فایل."],
      ["7Z", "فرمت فشرده‌سازی با نسبت فشرده‌سازی بالا."],
      ["TAR", "قالب بسته‌بندی فایل‌ها."],
      ["GZ", "فرمت فشرده‌سازی Gzip."],
      ["BZ2", "فرمت فشرده‌سازی Bzip2."],
      ["XZ", "فرمت فشرده‌سازی XZ."]
    ]
  },
  {
    category: "کتاب الکترونیکی",
    items: [
      ["EPUB", "فرمت رایج کتاب الکترونیکی."],
      ["MOBI", "فرمت کتاب الکترونیکی قدیمی."],
      ["AZW3", "فرمت کتاب الکترونیکی کیندل."],
      ["FB2", "فرمت کتاب الکترونیکی FictionBook."],
      ["CBZ", "قالب مجموعه تصاویر کمیک."],
      ["CBR", "قالب آرشیو کمیک."]
    ]
  }
];

let selectedFormat = null;
let selectedFile = null;
let ffmpeg = null;
let ffmpegLoaded = false;
let downloadUrl = null;

function renderFormats(search = "") {
  const list = $("formatList");
  list.innerHTML = "";

  formats.forEach(group => {
    const filtered = group.items.filter(item =>
      item[0].toLowerCase().includes(search.toLowerCase())
    );

    if (!filtered.length) return;

    const category = document.createElement("div");
    category.className = "format-category";

    const heading = document.createElement("h3");
    heading.textContent = group.category;
    category.appendChild(heading);

    filtered.forEach(([name, description]) => {
      const item = document.createElement("div");
      item.className = "format-item";

      if (selectedFormat === name) {
        item.classList.add("selected");
      }

      const main = document.createElement("div");
      main.className = "format-main";
      main.innerHTML = `<strong>${name}</strong><small>${description}</small>`;

      main.addEventListener("click", () => {
        selectedFormat = name;
        renderFormats($("searchInput").value);
        $("formatInfo").classList.add("hidden");
        updateButton();
      });

      const more = document.createElement("button");
      more.className = "more-btn";
      more.textContent = "...";
      more.title = "اطلاعات بیشتر";

      more.addEventListener("click", () => {
        $("infoTitle").textContent = name;
        $("infoDescription").textContent = description;
        $("infoUsage").textContent =
          "دسته‌بندی: " + group.category;
        $("infoConversion").textContent =
          "تبدیل این فرمت به فرمت‌های دیگر به نوع فایل و پشتیبانی موتور تبدیل بستگی دارد.";

        $("formatInfo").classList.remove("hidden");
        $("formatInfo").scrollIntoView({ behavior: "smooth" });
      });

      item.append(main, more);
      category.appendChild(item);
    });

    list.appendChild(category);
  });
}

function updateButton() {
  $("convertButton").disabled = !(selectedFile && selectedFormat);
}

$("fileInput").addEventListener("change", event => {
  selectedFile = event.target.files[0] || null;

  $("fileName").textContent = selectedFile
    ? `فایل انتخاب‌شده: ${selectedFile.name}`
    : "هنوز فایلی انتخاب نشده است.";

  $("downloadLink").classList.add("hidden");
  $("progressBox").classList.add("hidden");

  updateButton();
});

$("searchInput").addEventListener("input", event => {
  renderFormats(event.target.value);
});

$("closeInfo").addEventListener("click", () => {
  $("formatInfo").classList.add("hidden");
});

function setStatus(message) {
  $("status").textContent = message;
  $("progressBox").classList.remove("hidden");
}

function setProgress(value) {
  $("progressBar").style.width = `${value}%`;
}

function getExtension(filename) {
  return filename.split(".").pop().toLowerCase();
}

function getMime(format) {
  const types = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    bmp: "image/bmp",
    mp4: "video/mp4",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    ogg: "audio/ogg",
    pdf: "application/pdf"
  };

  return types[format.toLowerCase()] || "application/octet-stream";
}

async function loadFFmpeg() {
  if (ffmpegLoaded) return;

  setStatus("در حال بارگذاری موتور تبدیل... ممکن است بار اول کمی طول بکشد.");

  ffmpeg = new FFmpeg();

  ffmpeg.on("log", ({ message }) => {
    console.log(message);
  });

  ffmpeg.on("progress", ({ progress }) => {
    setProgress(Math.max(0, Math.min(100, Math.round(progress * 100))));
  });

  const baseURL =
    "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd";

  await ffmpeg.load({
    coreURL: await toBlobURL(
      `${baseURL}/ffmpeg-core.js`,
      "text/javascript"
    ),
    wasmURL: await toBlobURL(
      `${baseURL}/ffmpeg-core.wasm`,
      "application/wasm"
    )
  });

  ffmpegLoaded = true;
}

async function convertMedia(file, outputFormat) {
  await loadFFmpeg();

  const inputExtension = getExtension(file.name);
  const inputName = `input.${inputExtension}`;
  const outputName = `output.${outputFormat.toLowerCase()}`;

  setStatus("در حال آماده‌سازی فایل...");

  await ffmpeg.writeFile(
    inputName,
    new Uint8Array(await file.arrayBuffer())
  );

  setStatus("در حال تبدیل فایل...");

  const result = await ffmpeg.exec([
    "-i",
    inputName,
    outputName
  ]);

  if (result !== 0) {
    throw new Error(
      "موتور نتوانست این فایل را با فرمت انتخاب‌شده تبدیل کند."
    );
  }

  const data = await ffmpeg.readFile(outputName);

  return new Blob(
    [data],
    { type: getMime(outputFormat) }
  );
}

async function convertImage(file, outputFormat) {
  const supported = ["jpg", "jpeg", "png", "webp", "bmp"];

  if (!supported.includes(outputFormat.toLowerCase())) {
    throw new Error(
      "فعلاً تبدیل مستقیم به این فرمت تصویری فعال نیست."
    );
  }

  setStatus("در حال خواندن تصویر...");

  const imageUrl = URL.createObjectURL(file);

  try {
    const image = new Image();

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = imageUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;

    const context = canvas.getContext("2d");

    if (outputFormat === "jpg" || outputFormat === "jpeg") {
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    context.drawImage(image, 0, 0);

    return await new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error("ساخت فایل خروجی ناموفق بود."));
      }, getMime(outputFormat));
    });
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function downloadResult(blob, format) {
  if (downloadUrl) {
    URL.revokeObjectURL(downloadUrl);
  }

  downloadUrl = URL.createObjectURL(blob);

  const originalName = selectedFile.name.replace(/\.[^.]+$/, "");
  const link = $("downloadLink");

  link.href = downloadUrl;
  link.download = `${originalName}.${format.toLowerCase()}`;
  link.classList.remove("hidden");
}

$("convertButton").addEventListener("click", async () => {
  if (!selectedFile || !selectedFormat) return;

  $("convertButton").disabled = true;
  $("downloadLink").classList.add("hidden");
  setProgress(0);

  try {
    const inputExtension = getExtension(selectedFile.name);
    const outputFormat = selectedFormat.toLowerCase();

    if (inputExtension === outputFormat) {
      throw new Error("فرمت فایل ورودی و خروجی یکسان است.");
    }

    let result;

    if (selectedFile.type.startsWith("image/")) {
      result = await convertImage(selectedFile, outputFormat);
    } else if (
      selectedFile.type.startsWith("video/") ||
      selectedFile.type.startsWith("audio/")
    ) {
      result = await convertMedia(selectedFile, outputFormat);
    } else {
      throw new Error(
        "برای این نوع فایل هنوز موتور تبدیل فعال نشده است."
      );
    }

    downloadResult(result, outputFormat);

    setProgress(100);
    setStatus("تبدیل با موفقیت انجام شد.");
  } catch (error) {
    console.error(error);
    setStatus("خطا: " + error.message);
  } finally {
    $("convertButton").disabled = false;
  }
});

renderFormats();
