exports.up = (pgm) => {
  pgm.createTable("users", {
    id: "id",
    email: { type: "text", notNull: true },
    password_hash: { type: "text", notNull: true },
    email_verified_at: { type: "timestamptz", notNull: false },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });
  pgm.createIndex("users", "email", { unique: true });

  pgm.createTable("email_verification_tokens", {
    id: "id",
    user_id: {
      type: "integer",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    token_hash: { type: "text", notNull: true },
    expires_at: { type: "timestamptz", notNull: true },
    consumed_at: { type: "timestamptz", notNull: false },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("now()"),
    },
  });
  pgm.createIndex("email_verification_tokens", "token_hash", {
    unique: true,
  });
  pgm.createIndex("email_verification_tokens", "user_id");
};

exports.down = (pgm) => {
  pgm.dropTable("email_verification_tokens");
  pgm.dropTable("users");
};
