const dropArea = document.getElementById("drop-area");
const fileInput = document.getElementById("file-input");
const uploadButton = document.getElementById("upload-button");
const sampleButton = document.getElementById("sample-button");
const removeButton = document.getElementById("remove-button");
const preview = document.getElementById("preview");
const previewImage = document.getElementById("preview-image");
const placeholder = document.querySelector(".upload-placeholder");
const analyzeButton = document.getElementById("analyze-button");
const promptInput = document.getElementById("prompt");
const analysisSection = document.getElementById("analysis-section");
const analysisOutput = document.getElementById("analysis-output");
const analysisStatus = document.getElementById("analysis-status");
const toast = document.getElementById("toast");

let fileBlob = null;

const BACKEND_URL = window.BACKEND_URL || "http://localhost:8000";

function showToast(message, type = "info") {
  toast.textContent = message;
  toast.dataset.type = type;
  toast.hidden = false;
  setTimeout(() => {
    toast.hidden = true;
  }, 3200);
}

function resetFile() {
  fileBlob = null;
  fileInput.value = "";
  preview.hidden = true;
  placeholder.hidden = false;
}

function renderPreview(file) {
  const reader = new FileReader();
  reader.onload = () => {
    previewImage.src = reader.result;
    preview.hidden = false;
    placeholder.hidden = true;
  };
  reader.readAsDataURL(file);
}

function validateFile(file) {
  if (!file) return false;
  if (!file.type.startsWith("image/")) {
    showToast("仅支持图片文件，请重新选择。", "error");
    return false;
  }
  const maxSize = 6 * 1024 * 1024; // 6MB
  if (file.size > maxSize) {
    showToast("图片过大，请控制在 6MB 以内。", "error");
    return false;
  }
  return true;
}

function handleFiles(files) {
  const [file] = files;
  if (!validateFile(file)) return;
  fileBlob = file;
  renderPreview(file);
}

uploadButton.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (event) => {
  if (!event.target.files?.length) return;
  handleFiles(event.target.files);
});

removeButton.addEventListener("click", (event) => {
  event.preventDefault();
  resetFile();
});

dropArea.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropArea.classList.add("dragging");
});

dropArea.addEventListener("dragleave", () => {
  dropArea.classList.remove("dragging");
});

dropArea.addEventListener("drop", (event) => {
  event.preventDefault();
  dropArea.classList.remove("dragging");
  if (!event.dataTransfer?.files?.length) return;
  handleFiles(event.dataTransfer.files);
});

sampleButton.addEventListener("click", async () => {
  try {
    const response = await fetch("https://picsum.photos/800/500");
    const blob = await response.blob();
    const file = new File([blob], "sample.jpg", { type: blob.type });
    handleFiles([file]);
    showToast("已加载示例截图，可直接体验分析流程。", "success");
  } catch (error) {
    console.error(error);
    showToast("加载示例失败，请稍后再试。", "error");
  }
});

async function analyzeScreenshot() {
  if (!fileBlob) {
    showToast("请先上传截图。", "error");
    return;
  }

  const formData = new FormData();
  formData.append("screenshot", fileBlob);
  formData.append("prompt", promptInput.value.trim());

  analysisSection.hidden = false;
  analysisStatus.textContent = "分析中...";
  analysisStatus.classList.remove("success", "error");
  analysisOutput.textContent = "正在调用大模型，请稍候...";

  try {
    const response = await fetch(`${BACKEND_URL}/analyze`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.detail || "服务暂不可用，请稍后重试。");
    }

    const data = await response.json();
    analysisStatus.textContent = "分析完成";
    analysisStatus.classList.add("success");
    analysisOutput.textContent = data.analysis || "未获取到任何输出。";
  } catch (error) {
    analysisStatus.textContent = "分析失败";
    analysisStatus.classList.add("error");
    analysisOutput.textContent = error.message;
    showToast(error.message, "error");
  }
}

analyzeButton.addEventListener("click", () => analyzeScreenshot());

// 支持键盘快捷键（Ctrl/Cmd + Enter）触发分析
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
    analyzeScreenshot();
  }
});
