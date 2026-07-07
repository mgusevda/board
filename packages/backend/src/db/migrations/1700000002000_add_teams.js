exports.up = (pgm) => {
  pgm.createTable("teams", {
    id: "id",
    name: { type: "text", notNull: true },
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

  pgm.sql(
    "CREATE UNIQUE INDEX teams_name_lower_unique_idx ON teams (lower(name))"
  );
};

exports.down = (pgm) => {
  pgm.dropTable("teams");
};
