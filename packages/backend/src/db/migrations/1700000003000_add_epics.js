exports.up = (pgm) => {
  pgm.createTable("epics", {
    id: "id",
    team_id: {
      type: "integer",
      notNull: true,
      references: "teams",
      onDelete: "RESTRICT",
    },
    title: { type: "text", notNull: true },
    description: { type: "text", notNull: false },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });

  pgm.addConstraint("epics", "epics_id_team_id_unique", {
    unique: ["id", "team_id"],
  });

  pgm.createIndex("epics", "team_id");
};

exports.down = (pgm) => {
  pgm.dropTable("epics");
};
