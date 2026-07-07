import { epicRepository } from "../epics/epic.repository";
import { teamRepository } from "../teams/team.repository";
import { ticketRepository } from "./ticket.repository";
import { EpicTeamMismatchError, InvalidTicketFieldError, ticketService } from "./ticket.service";

jest.mock("./ticket.repository");
jest.mock("../epics/epic.repository");
jest.mock("../teams/team.repository");

const mockedTicketRepository = ticketRepository as jest.Mocked<typeof ticketRepository>;
const mockedEpicRepository = epicRepository as jest.Mocked<typeof epicRepository>;
const mockedTeamRepository = teamRepository as jest.Mocked<typeof teamRepository>;

const existingTicket = {
  id: 1,
  team_id: 10,
  epic_id: 100,
  type: "bug",
  state: "new",
  title: "Existing title",
  body: "Existing body",
  created_by: 1,
  created_by_email: "user@example.com",
  created_at: "2024-01-01T00:00:00.000Z",
  modified_at: "2024-01-01T00:00:00.000Z",
} as any;

beforeEach(() => {
  jest.clearAllMocks();
  mockedTicketRepository.findById.mockResolvedValue(existingTicket);
  mockedEpicRepository.findById.mockResolvedValue({ id: 100, team_id: 10 } as any);
});

describe("ticketService.updateTicket", () => {
  it("does not write to the database when nothing actually changed", async () => {
    const result = await ticketService.updateTicket(1, {
      teamId: existingTicket.team_id,
      epicId: existingTicket.epic_id,
      type: existingTicket.type,
      state: existingTicket.state,
      title: existingTicket.title,
      body: existingTicket.body,
    });

    expect(result).toEqual(existingTicket);
    expect(mockedTicketRepository.update).not.toHaveBeenCalled();
  });

  it("advances the ticket when a field actually changes", async () => {
    mockedTicketRepository.update.mockResolvedValue({ ...existingTicket, state: "in_progress" });

    const result = await ticketService.updateTicket(1, { state: "in_progress" });

    expect(mockedTicketRepository.update).toHaveBeenCalledWith(1, { state: "in_progress" });
    expect(result.state).toBe("in_progress");
  });

  it("rejects moving to a team while keeping an epic that belongs to a different team", async () => {
    mockedTeamRepository.findById.mockResolvedValue({ id: 20 } as any);

    await expect(ticketService.updateTicket(1, { teamId: 20 })).rejects.toBeInstanceOf(
      EpicTeamMismatchError
    );
    expect(mockedTicketRepository.update).not.toHaveBeenCalled();
  });
});

describe("ticketService.createTicket", () => {
  it("rejects an invalid ticket type", async () => {
    await expect(
      ticketService.createTicket({
        teamId: 1,
        epicId: null,
        type: "not-a-real-type",
        title: "Title",
        body: "Body",
        createdBy: 1,
      })
    ).rejects.toBeInstanceOf(InvalidTicketFieldError);
  });
});
