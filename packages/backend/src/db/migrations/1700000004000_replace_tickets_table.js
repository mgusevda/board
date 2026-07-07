exports.up = (pgm) => {
  pgm.dropTable("tickets");

  pgm.createTable("tickets", {
    id: "id",
    team_id: {
      type: "integer",
      notNull: true,
      references: "teams",
      onDelete: "RESTRICT",
    },
    epic_id: { type: "integer", notNull: false },
    type: {
      type: "text",
      notNull: true,
      check: "type IN ('bug', 'feature', 'fix')",
    },
    state: {
      type: "text",
      notNull: true,
      default: "new",
      check:
        "state IN ('new', 'ready_for_implementation', 'in_progress', 'ready_for_acceptance', 'done')",
    },
    title: { type: "text", notNull: true },
    body: { type: "text", notNull: true },
    created_by: {
      type: "integer",
      notNull: true,
      references: "users",
      onDelete: "RESTRICT",
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
    modified_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });

  pgm.addConstraint("tickets", "tickets_epic_team_fk", {
    foreignKeys: {
      columns: ["epic_id", "team_id"],
      references: "epics(id, team_id)",
      onDelete: "RESTRICT",
    },
  });

  pgm.createIndex("tickets", "team_id");
  pgm.createIndex("tickets", "epic_id");
};

exports.down = (pgm) => {
  pgm.dropTable("tickets");

  pgm.createTable("tickets", {
    id: "id",
    title: { type: "text", notNull: true },
    description: { type: "text", notNull: false },
    status: { type: "text", notNull: true, default: "open" },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });
};
