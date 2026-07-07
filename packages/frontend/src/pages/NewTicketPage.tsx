import { useNavigate, useSearchParams } from "react-router-dom";
import { TicketForm, TicketFormValues } from "../components/TicketForm";
import { createTicket } from "../api/tickets";

export function NewTicketPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultTeamId = Number(searchParams.get("team") ?? 0);

  async function handleSubmit(values: TicketFormValues) {
    const ticket = await createTicket({
      team_id: values.teamId,
      epic_id: values.epicId,
      type: values.type,
      title: values.title,
      body: values.body,
    });
    navigate(`/tickets/${ticket.id}`, { replace: true });
  }

  return (
    <div className="ticket-page">
      <h1>New ticket</h1>
      <TicketForm
        initialValues={{
          teamId: defaultTeamId,
          epicId: null,
          type: "bug",
          title: "",
          body: "",
        }}
        submitLabel="Create ticket"
        onSubmit={handleSubmit}
      />
    </div>
  );
}
