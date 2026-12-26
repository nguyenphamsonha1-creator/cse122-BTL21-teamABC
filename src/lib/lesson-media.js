import variableJars from "../assets/variable-jars.jpg?url";

export const LESSON_SECTIONS = {
  theory: "Lý thuyết bài giảng",
  image: "Ảnh minh họa",
  lab: "Phòng thí nghiệm kéo thả",
};

export const MAX_ILLUSTRATION_SIZE = 800 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function illustrationUrl(illustration) {
  if (illustration?.sample === "variables") return variableJars;
  const data = illustration?.data;
  return typeof data === "string" && /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(data)
    ? data
    : "";
}

export async function readIllustration(file) {
  if (!IMAGE_TYPES.includes(file.type) || !file.size || file.size > MAX_ILLUSTRATION_SIZE) {
    throw new Error("Chọn ảnh JPG, PNG hoặc WebP hợp lệ, tối đa 800 KB.");
  }
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", reject);
    reader.readAsDataURL(file);
  });
  const image = new Image();
  image.src = data;
  await image.decode();
  return data;
}

export function orderedLessonSections(order, active) {
  return [...new Set([...(Array.isArray(order) ? order : []), ...Object.keys(LESSON_SECTIONS)])]
    .filter((section) => active.includes(section));
}
