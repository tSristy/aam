import { tableExists } from './helpers.js';

// Article placements change from Food / Clothing / Social Works to the three
// programme pages. Existing assignments are carried over:
//   food_distribution, clothing_distribution → relief_welfare
//   social_works                             → healthcare
export default {
  name: '005-program-placements',
  phase: 'schema',
  async up({ sequelize, qi }) {
    if (!(await tableExists(qi, 'content_placements'))) return;
    const all = "'food_distribution','clothing_distribution','social_works','healthcare','eye_operations','relief_welfare'";
    await sequelize.query(`ALTER TABLE content_placements MODIFY placement ENUM(${all}) NOT NULL`);
    const map = { food_distribution: 'relief_welfare', clothing_distribution: 'relief_welfare', social_works: 'healthcare' };
    for (const [from, to] of Object.entries(map)) {
      await sequelize.query(
        `INSERT IGNORE INTO content_placements (post_id, placement)
         SELECT post_id, ? FROM content_placements WHERE placement = ?`,
        { replacements: [to, from] }
      );
      await sequelize.query('DELETE FROM content_placements WHERE placement = ?', { replacements: [from] });
    }
    await sequelize.query(
      "ALTER TABLE content_placements MODIFY placement ENUM('healthcare','eye_operations','relief_welfare') NOT NULL"
    );
  }
};
