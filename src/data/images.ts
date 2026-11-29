/**
 * Every illustration in one place. `require` must use static paths,
 * so we list them here once and import `images.x` everywhere else.
 *
 * All art came from the Stitch export.
 */
export const images = {
  island: require('../../assets/images/island.jpg'),
  islandParadise: require('../../assets/images/island_paradise.jpg'),
  capyOnsen: require('../../assets/images/capy_onsen.jpg'),
  capyStudy: require('../../assets/images/capy_study.jpg'),
  capyAlone: require('../../assets/images/capy_alone.jpg'),
  capyHabits: require('../../assets/images/capy_habits.jpg'),
  capyHappy: require('../../assets/images/capy_happy.jpg'),
  capySad: require('../../assets/images/capy_sad.jpg'),
  bannerLantern: require('../../assets/images/banner_lantern.jpg'),
  icon: require('../../assets/icon.png'),

  friends: {
    sleepy: require('../../assets/images/friends/sleepy.jpg'),
    chef: require('../../assets/images/friends/chef.jpg'),
    gym: require('../../assets/images/friends/gym.jpg'),
    ninja: require('../../assets/images/friends/ninja.jpg'),
    astronaut: require('../../assets/images/friends/astronaut.jpg'),
  },
} as const;
