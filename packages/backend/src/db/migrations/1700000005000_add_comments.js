exports.up = (pgm) => {
  pgm.createTable("comments", {
    id: "id",
    ticket_id: {
      type: "integer",
      notNull: true,
      references: "tickets",
      onDelete: "CASCADE",
    },
    author_id: {
      type: "integer",
      notNull: true,
      references: "users",
      onDelete: "RESTRICT",
    },
    body: { type: "text", notNull: true },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });

  pgm.createIndex("comments", "ticket_id");
};

exports.down = (pgm) => {
  pgm.dropTable("comments");
};
