exports.up = (pgm) => {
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

exports.down = (pgm) => {
  pgm.dropTable("tickets");
};
