// Create PostgreSQL Connection Pool here !
import * as pg from "pg";
const { Pool } = pg.default;

const connectionPool = new Pool({
  connectionString:
    "postgresql://postgres:ehIPHM8jgq0rGx9@localhost:5432/questions-test",
});

export default connectionPool;
