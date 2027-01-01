export function openApi(site: string) {
  return {
    openapi: "3.0.3",
    info: {
      title: "Padel Holidays booking API",
      version: "1.0.0",
      description: "Enquiry, quote, booking and chat API for the assistant. Admin routes need Authorization: Bearer <ADMIN_API_TOKEN>. The owner approves a quote before any Stripe payment link exists."
    },
    servers: [{ url: site }],
    paths: {
      "/api/health": { get: { summary: "Health", responses: { "200": { description: "OK" } } } },
      "/api/enquiries": { post: { summary: "Create an enquiry", responses: { "201": { description: "Stored" } } } },
      "/api/quotes/{token}": { get: { summary: "Public approved quote", responses: { "200": { description: "Quote" } } } },
      "/api/quotes/{token}/accept": { post: { summary: "Accept an approved quote and open Stripe Checkout for the deposit or full amount", responses: { "200": { description: "Checkout URL" } } } },
      "/api/stripe/webhook": { post: { summary: "Stripe webhook", responses: { "200": { description: "Received" } } } },
      "/api/chat": { post: { summary: "Website chat or handoff into an enquiry", responses: { "200": { description: "Reply" } } } },
      "/api/admin/summary": { get: { summary: "Counts", responses: { "200": { description: "Summary" } } } },
      "/api/admin/enquiries": { get: { summary: "List enquiries", responses: { "200": { description: "Enquiries" } } } },
      "/api/admin/quotes": {
        get: { summary: "List quotes", responses: { "200": { description: "Quotes" } } },
        post: { summary: "Create a draft quote", responses: { "201": { description: "Draft" } } }
      },
      "/api/admin/quotes/{id}/approve": { post: { summary: "Owner approves a quote and emails the guest the link", responses: { "200": { description: "Approved" } } } },
      "/api/admin/bookings": { get: { summary: "List bookings", responses: { "200": { description: "Bookings" } } } },
      "/api/admin/bookings/{id}/balance-link": { post: { summary: "Create a Stripe Checkout session for the balance", responses: { "200": { description: "URL" } } } }
    }
  };
}
