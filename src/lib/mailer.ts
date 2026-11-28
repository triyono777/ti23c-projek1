export interface SendReminderEmailParams {
  to: string;
  studentName: string;
  taskTitle: string;
  courseName: string;
  formattedDeadline: string;
}

export async function sendReminderEmail(
  params: SendReminderEmailParams
): Promise<{ delivered: boolean; channel: "resend" | "log" }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "noreply@example.com";

  const subject = `[Pengingat H-1] ${params.taskTitle} (${params.courseName})`;
  const text = [
    `Halo ${params.studentName},`,
    "",
    `Tugas "${params.taskTitle}" untuk mata kuliah ${params.courseName} akan jatuh tempo pada ${params.formattedDeadline}.`,
    "",
    "Segera cek Student Task Manager untuk memperbarui progres Anda.",
  ].join("\n");

  if (!apiKey) {
    console.info("[ReminderMailer:dev-log]", {
      to: params.to,
      subject,
    });
    return { delivered: true, channel: "log" };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: params.to,
      subject,
      text,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `Resend API error (${response.status}): ${errorBody || response.statusText}`
    );
  }

  return { delivered: true, channel: "resend" };
}
