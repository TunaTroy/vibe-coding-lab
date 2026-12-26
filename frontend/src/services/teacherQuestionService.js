import { apiFetch } from "./api";

const questions = "/api/teacher/questions";
const detail = id => `${questions}/${encodeURIComponent(id)}`;

export async function getAuthoringLevels() {
  const { tenses } = await apiFetch("/api/tenses");
  const presentSimple = tenses.find(tense => tense.code === "PRESENT_SIMPLE");
  if (!presentSimple) return [];
  const { levels } = await apiFetch(`/api/tenses/${encodeURIComponent(presentSimple.id)}/levels`);
  return levels.filter(level => !level.isBoss && level.order >= 1 && level.order <= 5)
    .sort((a, b) => a.order - b.order);
}

export function listTeacherQuestions({ levelId, status, before } = {}) {
  const query = new URLSearchParams();
  if (levelId) query.set("levelId", levelId);
  if (status) query.set("status", status);
  if (before) query.set("before", before);
  return apiFetch(query.size ? `${questions}?${query}` : questions);
}

export const getTeacherQuestion = id => apiFetch(detail(id));

export function createTeacherQuestion(levelId, question, supersedesId) {
  return apiFetch(questions, { method: "POST", body: { levelId, question, supersedesId } });
}

export const editTeacherQuestion = (id, version, question) =>
  apiFetch(detail(id), { method: "PUT", body: { version, question } });

export const submitTeacherQuestion = (id, version) =>
  apiFetch(`${detail(id)}/submit`, { method: "POST", body: { version } });

function review(id, action, body) {
  return apiFetch(`/api/admin/questions/${encodeURIComponent(id)}/${action}`, { method: "POST", body });
}

export const publishTeacherQuestion = (id, version) => review(id, "publish", { version });
export const rejectTeacherQuestion = (id, version, reason) => review(id, "reject", { version, reason });
export const archiveTeacherQuestion = (id, version) => review(id, "archive", { version });

export function questionActionError(error) {
  if (error?.status === 409) {
    if (error.message === "Change would leave the reviewed question bank below its requirements.") {
      return { refresh: false, message: "Không thể thực hiện vì ngân hàng câu hỏi của Level sẽ không còn đủ số câu hoặc độ khó theo yêu cầu." };
    }
    return { refresh: true, message: "Câu hỏi đã thay đổi trên máy chủ." };
  }
  const messages = {
    0: "Không thể kết nối. Nội dung đang nhập vẫn được giữ, bạn có thể thử lại.",
    400: "Dữ liệu chưa hợp lệ. Hãy kiểm tra các trường được đánh dấu.",
    401: "Phiên đã hết hạn. Hãy đăng nhập lại.",
    403: "Bạn không có quyền thực hiện thao tác này.",
    404: "Không tìm thấy câu hỏi hoặc Level này.",
    413: "Nội dung gửi lên vượt quá giới hạn.",
    422: "Câu hỏi chưa đáp ứng yêu cầu của Level. Hãy kiểm tra nội dung và đáp án.",
  };
  return { refresh: false, message: messages[error?.status] ?? "Không thể hoàn tất thao tác. Hãy thử lại." };
}
