// SPDX-License-Identifier: AGPL-3.0-only
// Book symbols may be a family of entities, each with its own appearance bit.
export const appearances = {
  WatageSan: ["WatageSan_0","WatageSanSeed_0"],
  GuwaGuwaDori: ["GuwaGuwaDori_C"],
  PuchiPuchiKun: ["PuchiPuchiKunGenerator","PuchiPuchiSwamp"],
  TsuttsukiSan: ["TsuttsukiSan","PuchiPuchiKun_Bomb"],
  KumoMushi: ["KumoMushi_0"],
  BokanGuri: ["BokanGuri","BokanGuriGenerator"],
  Heyho: ["Heyho_Red"],
  Karugamo: ["Karugamo_Parent","Karugamo_Child_0","Karugamo_Child_1"],
  GenshiHeyho: ["GenshiHeyho","GenshiHeyho_0"],
  PuchiPakkun: ["PuchiPakkunGenerateFlower_0","PuchiPakkunSeed_0","PuchiPakkunSeed_1"],
  Slime: ["Slime_0"],
  HoyaBoya: ["HoyaBoya_0","HoyaBoya_1","HoyaBoya_2","HoyaBoya_3","HoyaBoya_4"],
};

// Width and height in HUD cells, followed by default grid coordinates.
export const footprints = {
  "LifeGauge_Big": [5, 1, 0, 0],
  "LifeGauge_Small": [3, 1, 0, 0],
  "FlowerRadar_Inside": [2, 2, 13, 0],
  "FlowerRadar_Outside": [2, 2, 13, 0],
  "FlowerRadar_Small": [1, 1, 14, 0],
  "HatenaCloudRadar_Inside": [2, 2, 13, 0],
  "HatenaCloudRadar_Outside": [2, 2, 13, 0],
  "HatenaCloudRadar_Small": [1, 1, 14, 0],
  "FruitRadar_All": [2, 2, 13, 0],
  "FruitRadar_Apple": [1, 1, 14, 0],
  "FruitRadar_RedPepper": [1, 1, 14, 0],
  "FruitRadar_Watermelon": [1, 1, 14, 0],
  "FruitRadar_NoteFruit": [1, 1, 14, 0],
  "FruitRadar_HeartKabu": [1, 1, 14, 0],
  "FruitRadar_Avocado": [1, 1, 14, 0],
  "FruitRadar_Kurumi": [1, 1, 14, 0],
  "Bioscanner_Square": [3, 3, 0, 2],
  "Bioscanner_Circle": [3, 3, 0, 2],
  "Bioscanner_Wide": [5, 3, 0, 2],
  "NameBoard_A": [4, 1, 11, 7],
  "NameBoard_B": [3, 1, 11, 7],
  "SpeedMeter_Horizontal": [2, 2, 13, 6],
  "SpeedMeter_Vertical": [2, 3, 13, 5],
  "SpeedMeter_Vector": [2, 2, 12, 5],
  "WeightScale_Plate": [2, 2, 13, 6],
  "WeightScale_Balance": [3, 2, 12, 6],
  "WeightScale_Spring": [1, 5, 0, 0],
  "Cardiometer_Wave": [4, 2, 0, 0],
  "Cardiometer_Heart": [2, 2, 0, 0],
  "FlavorSensor_Triangle": [3, 3, 12, 5],
  "FlavorSensor_ReversedTriangle": [3, 3, 12, 0],
  "Pedometer_Count": [2, 1, 0, 6],
  "WaterQualityMeter_Aquarium": [2, 2, 0, 5],
  "WaterQualityMeter_Beaker": [2, 2, 0, 5],
  "Inclinometer_Inside": [2, 2, 0, 0],
  "Inclinometer_Outside": [2, 2, 0, 0],
  "ElevationGauge_Big": [1, 5, 14, 1],
  "ElevationGauge_Small": [1, 3, 14, 1],
  "HorizontalGauge_Big": [5, 1, 5, 0],
  "HorizontalGauge_Small": [3, 1, 6, 0],
  "Thermometer_Gauge": [1, 4, 14, 3],
  "Thermometer_Meter": [2, 2, 13, 6],
  "AchievementsCounter_PieChart": [2, 2, 13, 0],
  "AchievementsCounter_Percent": [2, 1, 13, 0],
  "AchievementsCounter_Star": [3, 2, 12, 0],
  "EggCounter_Appearance": [5, 1, 0, 0],
  "EggCounter_Material": [2, 1, 0, 0],
  "EggCounter_Count": [2, 1, 0, 0],
  "ElapsedTimer_Digital": [2, 1, 13, 0],
  "ElapsedTimer_Analog": [2, 2, 13, 0],
  "PictureBookLog_Big": [5, 7, 0, 0],
  "PictureBookLog_Small": [5, 2, 0, 5],
  "CompleteAward_BiologicalResearch": [2, 2, 13, 0],
  "CompleteAward_MainAchievements": [2, 2, 13, 0],
  "CompleteAward_SpecialFlower": [2, 2, 13, 0],
  "CompleteAward_Achievements": [2, 2, 13, 0],
};

// These discoveries are filed with one creature but lead to a different habitat.
export const discoveryLevels = {
  BaneBatta_AttackMicroAhodori: "9-2",
  BaneBatta_StepMicroWatageSan: "9-2",
  GuwaGuwaDori_Die: "4-2",
  GuwaGuwaDori_Heart: "2-1",
  Heyho_BakeBread: "4-5",
  KorogariMushi_EatWaterMelon: "7-4",
  PansySan_Bathing: "2-4",
  PansySan_CultivationCapsium: "1-2",
  PansySan_EatCapsium: "1-2",
  PansySan_FlowerBloomAllWatageSanCourse: "1-3",
  PansySan_PullOutTurnip: "1-5",
  PansySan_RecoveryCapsium: "2-4",
  PansySan_RecoveryFruits: "3-2",
  PansySan_SeaWater: "3-2",
};

// Group map symbols and one-time notices by the chapter where they appear.
export const chapterVariants = {
  1: [
    "FLAG_Appear_GuwaGuwaDori",
    "FLAG_Appear_GuwaGuwaDori_A",
    "FLAG_Appear_GuwaGuwaDori_B",
    "FLAG_Appear_GuwaGuwaDori_D",
    "FLAG_Appear_GuwaGuwaDori_E",
    "FLAG_Appear_GuwaGuwaDori_E2",
    "FLAG_Appear_GuwaGuwaDori_F",
    "FLAG_Appear_GuwaGuwaDori_G",
    "FLAG_Appear_GuwaGuwaDori_LowF",
    "FLAG_Appear_PansySan_Big",
    "FLAG_Appear_PansySan_LightBlue",
    "FLAG_Appear_PansySan_Pink",
    "FLAG_Appear_PansySan_Purple",
    "FLAG_Appear_PansySan_Small",
    "FLAG_Appear_WatageSan"
  ],
  2: [
    "FLAG_Appear_HirariSan_Green",
    "FLAG_Appear_HirariSan_Purple",
    "FLAG_Appear_KasaDori_Kid",
    "FLAG_Appear_KumoMushi",
    "FLAG_Appear_PuchiPuchiKun"
  ],
  4: [
    "FLAG_Appear_Heyho"
  ],
  6: [
    "FLAG_Appear_Karugamo"
  ],
  8: [
    "FLAG_Appear_PuchiPakkun"
  ],
  10: [
    "FLAG_Appear_HoyaBoya",
    "FLAG_Appear_Slime"
  ]
};

export const variantFlags = Object.values(chapterVariants).flat();

// Key 0 is shared across the book. Leave camera switches and transient
// triggers alone when marking scenes as seen.
export const chapterScenes = {
  0: [
    "FLAG_ZoomIn_First",
    "FLAG_World_NewWorldExist",
    "FLAG_EventTutorialCourse_In",
    "MES_2ndRound_FirstCourseIn"
  ],
  1: [
    "FLAG_AwaAwaKaeru_BeFruity",
    "FLAG_AwaAwaKaeru_OpenDemo",
    "MES_World_AwaAwaKaeru_000",
    "MES_World_AwaAwaKaeru_001",
    "MES_World_GuwaGuwaDori_LowF",
    "MES_World_PansySan_Purple",
    "MES_World_PansySan_LightBlue",
    "MES_World_PansySan_Pink",
    "MES_World_PansySan_Fruit",
    "MES_World_PansySan_MakeCorolla",
    "MES_World_PansySan_ReceiveCorolla"
  ],
  2: [
    "MES_World_HirariSan_Purple_Discovery",
    "FLAG_AppearDemoEnd_TsuttsukiSan",
    "DaidaraBotchi_IsStand",
    "MES_World_KasaDori_000",
    "MES_World_Kurumi_000",
    "MES_World_FaceRock_000"
  ],
  4: [
    "FLAG_KiseiMushiDemo_End",
    "FLAG_ChuSanDemo_End",
    "FLAG_DorishishiDemo_End"
  ],
  6: [
    "FLAG_Karugamo_AppearDemo",
    "FLAG_GokurakuCho_AppearDemo"
  ],
  7: [
    "FLAG_SunaAnko_Pause"
  ],
  9: [
    "FLAG_MicroWatageSan_ClearDemo",
    "FLAG_MicroKumoMushi_ClearDemo",
    "FLAG_BaneBatta_ClearDemo",
    "FLAG_MekiMekiSan_ClearDemo",
    "FLAG_MicroNomozu_Demo"
  ],
  10: [
    "FLAG_KyuChanMoonRotation",
    "FLAG_KyuChanMoonRotation_Reference"
  ]
};

export const seenScenes = Object.values(chapterScenes).flat();
