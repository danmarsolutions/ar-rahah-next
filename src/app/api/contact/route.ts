import { Resend } from "resend";
import { NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

const CONTACT_RECIPIENT =
  process.env.CONTACT_TO_EMAIL ?? "afzalshahjee@yahoo.com";
const CONTACT_SENDER =
  process.env.CONTACT_FROM_EMAIL ??
  "Ar Rahah Contact Form <onboarding@resend.dev>";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const tripLabels: Record<string, string> = {
      general: "General Inquiry",
      "turkey-ottomans-2026":
        "Rise of the Ottomans - Turkey (Aug 2026)",
      "sandy-lanes-cottage": "Sandy Lanes Cottage Resort (Aug 2026)",
      other: "Other / Future Trips",
    };

    const tripLabel =
      tripLabels[data.tripInquiry] ||
      data.tripInquiry ||
      "Not specified";

    const { error } = await resend.emails.send({
      from: CONTACT_SENDER,
      to: CONTACT_RECIPIENT,
      replyTo: data.email,
      subject: `New Inquiry: ${tripLabel} - ${String(data.fullName ?? "").replace(/[\r\n]+/g, " ")}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px;">
            New Contact Form Submission
          </h2>
          
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold; width: 40%;">Name:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${escapeHtml(data.fullName)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">Email:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">
                <a href="mailto:${escapeHtml(data.email)}">${escapeHtml(data.email)}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">Phone:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${escapeHtml(data.dialCode)} ${escapeHtml(data.phoneNumber)}</td>
            </tr>
            ${
              data.address
                ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">Address:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${escapeHtml(data.address)}</td>
            </tr>
            `
                : ""
            }
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">Trip Inquiry:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${escapeHtml(tripLabel)}</td>
            </tr>
            ${
              data.bestTimeToContact
                ? `
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">Best Time to Contact:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${escapeHtml(data.bestTimeToContact)}</td>
            </tr>
            `
                : ""
            }
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee; font-weight: bold;">Marketing Emails:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #eee;">${data.receiveMarketingEmails ? "Yes, opted in" : "No"}</td>
            </tr>
          </table>
          
          ${
            data.message
              ? `
          <div style="margin-top: 20px;">
            <h3 style="color: #333; margin-bottom: 10px;">Message:</h3>
            <p style="background: #f9f9f9; padding: 15px; border-radius: 5px; white-space: pre-wrap;">${escapeHtml(data.message)}</p>
          </div>
          `
              : ""
          }
          
          <p style="color: #888; font-size: 12px; margin-top: 30px;">
            This email was sent from the Ar Rahah website contact form.
          </p>
        </div>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        { error: error.message || "Failed to send email" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
