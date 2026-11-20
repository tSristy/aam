// Creates the three managed events with their default titles. Existing rows
// are never overwritten.
export const DEFAULT_EVENTS = [
  { key: 'join_program', title: 'Monthly Patient Consultation Activities', mode: 'auto', location: 'Phulpur, Mymensingh, Bangladesh' },
  { key: 'winter_clothing', title: 'Winter Clothing Distribution', mode: 'none', location: null },
  { key: 'flood_relief', title: 'Flood and Disaster Relief Food Distribution', mode: 'none', location: null }
];

export default {
  name: '004-seed-events',
  phase: 'data',
  async up({ sequelize }) {
    for (const event of DEFAULT_EVENTS) {
      await sequelize.query(
        `INSERT IGNORE INTO events (event_key, title, date_mode, location, created_at, updated_at)
         VALUES (?, ?, ?, ?, NOW(), NOW())`,
        { replacements: [event.key, event.title, event.mode, event.location] }
      );
    }
  }
};
