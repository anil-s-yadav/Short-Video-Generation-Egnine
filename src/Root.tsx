import React from "react";
import { Composition, Still } from "remotion";
import { defaultProjectConfig } from "./defaultConfig";
import {
  calculateTotalFrames,
  YouTubeExplainer,
} from "./compositions/YouTubeExplainer";
import { YouTubeShort } from "./compositions/YouTubeShort";
import {
  calculateScenePreviewMetadata,
  ScenePreviewComposition,
  type ScenePreviewProps,
} from "./compositions/ScenePreviewComposition";
import {
  COOKER_SAFETY_PLUG_FPS,
  COOKER_SAFETY_PLUG_TOTAL_FRAMES,
  CookerSafetyPlugShort,
} from "./compositions/cooker-safety-plug/CookerSafetyPlugShort";
import { CookerSafetyPlugThumb } from "./scenes/cooker-safety-plug/CookerSafetyPlugThumb";
import { ShortThumbnail } from "./components/ShortThumbnail";
import { LastGtaShort, LAST_GTA_TOTAL_FRAMES } from "./compositions/LastGtaShort";
import { LastGtaThumb } from "./compositions/LastGtaThumb";
import { DoomMaskShort } from "./scenes/doom-mask/DoomMaskShort";
import { DoomMaskThumb } from "./compositions/DoomMaskThumb";
import { DOOM_TOTAL_FRAMES } from "./scenes/doom-mask/captionsConfig";
import { VideoProjectConfig } from "./types";
import { DemoNoirShort } from "./scenes/demo-noir/DemoNoirShort";
import { DemoNoirThumb } from "./compositions/DemoNoirThumb";
import { DEMONOIR_FPS, DEMONOIR_TOTAL_FRAMES } from "./scenes/demo-noir/captionsConfig";
import {
  ENGINE_SHOWCASE_FPS,
  ENGINE_SHOWCASE_FRAMES,
  EngineShowcase,
} from "./videos/engine-showcase/EngineShowcase";
import { GasGeyserShort } from "./scenes/gas-geyser/GasGeyserShort";
import { GasGeyserThumb } from "./scenes/gas-geyser/GasGeyserThumb";
import { GAS_GEYSER_FPS, GAS_GEYSER_TOTAL_FRAMES } from "./scenes/gas-geyser/timeline";
import { WinterMorningWalkShort } from "./scenes/winter-morning-walk/WinterMorningWalkShort";
import { WinterMorningWalkThumb } from "./scenes/winter-morning-walk/WinterMorningWalkThumb";
import { WINTER_FPS, WINTER_TOTAL_FRAMES } from "./scenes/winter-morning-walk/timeline";
import { ReheatedCookingOilShort } from "./scenes/reheated-cooking-oil/ReheatedCookingOilShort";
import { ReheatedCookingOilThumb } from "./scenes/reheated-cooking-oil/ReheatedCookingOilThumb";
import { OIL_FPS, OIL_TOTAL_FRAMES } from "./scenes/reheated-cooking-oil/timeline";
import { ThePainkillerTrapShort } from "./scenes/the-painkiller-trap/ThePainkillerTrapShort";
import { ThePainkillerTrapThumb } from "./scenes/the-painkiller-trap/ThePainkillerTrapThumb";
import { PK_FPS, PK_TOTAL_FRAMES } from "./scenes/the-painkiller-trap/timeline";
import { ElectricWireShort } from "./scenes/electric-wire/ElectricWireShort";
import { ElectricWireThumb } from "./scenes/electric-wire/ElectricWireThumb";
import { ELECTRIC_WIRE_FPS, ELECTRIC_WIRE_TOTAL_FRAMES } from "./scenes/electric-wire/timeline";
import { AirplaneBleedHoleShort } from "./scenes/airplane-hole-myth/AirplaneBleedHoleShort";
import { AirplaneBleedHoleThumb } from "./scenes/airplane-hole-myth/AirplaneBleedHoleThumb";
import { AIRPLANE_FPS, AIRPLANE_TOTAL_FRAMES } from "./scenes/airplane-hole-myth/timeline";
import { OverchargingPhoneShort } from "./scenes/overcharging-phone/OverchargingPhoneShort";
import { OverchargingPhoneThumb } from "./scenes/overcharging-phone/OverchargingPhoneThumb";
import { OVERCHARGING_FPS, OVERCHARGING_TOTAL_FRAMES } from "./scenes/overcharging-phone/timeline";
import { ChickenThaliShort } from "./scenes/180rs-chicken-thali/ChickenThaliShort";
import { ChickenThaliThumb } from "./scenes/180rs-chicken-thali/ChickenThaliThumb";
import {
  CHICKEN_THALI_FPS,
  CHICKEN_THALI_TOTAL_FRAMES,
} from "./scenes/180rs-chicken-thali/timeline";
import { FraudCallShort } from "./scenes/fraud-call/FraudCallShort";
import { FraudCallThumb } from "./scenes/fraud-call/FraudCallThumb";
import {
  FRAUD_CALL_FPS,
  FRAUD_CALL_TOTAL_FRAMES,
} from "./scenes/fraud-call/timeline";
import { IgnorePersonShort } from "./scenes/ignore-person-video/IgnorePersonShort";
import { IgnorePersonThumb } from "./scenes/ignore-person-video/IgnorePersonThumb";
import {
  IGNORE_PERSON_FPS,
  IGNORE_PERSON_TOTAL_FRAMES,
} from "./scenes/ignore-person-video/timeline";
import { RealValuePsychologyShort } from "./scenes/real-value-psychology/RealValuePsychologyShort";
import { RealValuePsychologyThumb } from "./scenes/real-value-psychology/RealValuePsychologyThumb";
import {
  RV_FPS,
  RV_TOTAL_FRAMES,
} from "./scenes/real-value-psychology/timeline";
import { CaughtLieShort } from "./scenes/caught-lie/CaughtLieShort";
import { CaughtLieThumb } from "./scenes/caught-lie/CaughtLieThumb";
import caughtLieTimeline from "./data/caught_lie_timeline.json";
import { ZeigarnikEffectShort } from "./scenes/zeigarnik-effect/ZeigarnikEffectShort";
import { ZeigarnikEffectThumb } from "./scenes/zeigarnik-effect/ZeigarnikEffectThumb";
import zeigarnikEffectTimeline from "./data/zeigarnik_effect_timeline.json";
import { JyadaSafaiMatDoShort } from "./scenes/jyada-safai-mat-do/JyadaSafaiMatDoShort";
import { JyadaSafaiMatDoThumb } from "./scenes/jyada-safai-mat-do/JyadaSafaiMatDoThumb";
import jyadaSafaiMatDoTimeline from "./data/jyada_safai_mat_do_timeline.json";
import { HaloEffectShort } from "./scenes/halo-effect/HaloEffectShort";
import { HaloEffectThumb } from "./scenes/halo-effect/HaloEffectThumb";
import haloEffectTimeline from "./data/halo_effect_timeline.json";
import { StrategicSilenceShort } from "./scenes/strategic-silence/StrategicSilenceShort";
import { StrategicSilenceThumb } from "./scenes/strategic-silence/StrategicSilenceThumb";
import strategicSilenceTimeline from "./data/strategic_silence_timeline.json";
import { IntermittentReinforcementShort } from "./scenes/intermittent-reinforcement/IntermittentReinforcementShort";
import { IntermittentReinforcementThumb } from "./scenes/intermittent-reinforcement/IntermittentReinforcementThumb";
import intermittentReinforcementTimeline from "./data/intermittent_reinforcement_timeline.json";
import { PsychologicalReactanceShort } from "./scenes/psychological-reactance/PsychologicalReactanceShort";
import { PsychologicalReactanceThumb } from "./scenes/psychological-reactance/PsychologicalReactanceThumb";
import psychologicalReactanceTimeline from "./data/psychological_reactance_timeline.json";
<<<<<<< HEAD
import { ParkedCarACShort } from "./scenes/sleep-in-car/ParkedCarACShort";
import { ParkedCarACThumb } from "./scenes/sleep-in-car/ParkedCarACThumb";
import { SLEEP_IN_CAR_FPS, SLEEP_IN_CAR_TOTAL_FRAMES } from "./config/timeline";
import { OutcomeBiasShepherdShort } from "./scenes/outcome-bias-shepherd/OutcomeBiasShepherdShort";
import { OutcomeBiasShepherdThumb } from "./scenes/outcome-bias-shepherd/OutcomeBiasShepherdThumb";
import outcomeBiasShepherdTimeline from "./data/outcome_bias_shepherd_timeline.json";
import { ImmunePrivilegeEyes } from "./scenes/immune-privilege-eyes/ImmunePrivilegeEyes";
import { ImmunePrivilegeEyesThumb } from "./scenes/immune-privilege-eyes/ImmunePrivilegeEyesThumb";
import immunePrivilegeEyesTimeline from "./data/immune_privilege_eyes_timeline.json";
=======
import { LeavePeoplePsycologyShort } from "./scenes/leave-people-psycology/LeavePeoplePsycologyShort";
import { LeavePeoplePsycologyThumb } from "./scenes/leave-people-psycology/LeavePeoplePsycologyThumb";
import leavePeopleTimeline from "./data/leave_people_psycology_timeline.json";
>>>>>>> 3a8c9ac5691646b8fb375fda16290d209d260d37
// __AUTO_EPISODE_IMPORTS__

export const RemotionRoot: React.FC = () => {
  const fps = defaultProjectConfig.fps || 30;
  const totalDuration = calculateTotalFrames(
    defaultProjectConfig.scenes,
    fps
  );

  return (
    <>
      {/* __AUTO_EPISODES__ */}
<<<<<<< HEAD
      {/* --- Seinen Anime Science-Thriller: Immune Privilege Eyes (1080x1920, 30fps) --- */}
      <Composition
        id="ImmunePrivilegeEyes"
        component={ImmunePrivilegeEyes}
        durationInFrames={immunePrivilegeEyesTimeline.totalFrames}
        fps={immunePrivilegeEyesTimeline.fps}
=======
      {/* --- 2.5D Living Diorama: Cooker Safety Plug (1080x1920, 30fps, 92.02s) --- */}
      <Composition
        id="CookerSafetyPlugShort"
        component={CookerSafetyPlugShort}
        durationInFrames={COOKER_SAFETY_PLUG_TOTAL_FRAMES}
        fps={COOKER_SAFETY_PLUG_FPS}
>>>>>>> 3a8c9ac5691646b8fb375fda16290d209d260d37
        width={1080}
        height={1920}
      />
      <Still
<<<<<<< HEAD
        id="ImmunePrivilegeEyesThumb"
        component={ImmunePrivilegeEyesThumb}
        width={1080}
        height={1920}
      />
      {/* --- Storybook 3D: Outcome Bias / Shepherd & Guard Dog (1080x1920, 30fps) --- */}
      <Composition
        id="OutcomeBiasShepherdShort"
        component={OutcomeBiasShepherdShort}
        durationInFrames={outcomeBiasShepherdTimeline.totalFrames}
        fps={outcomeBiasShepherdTimeline.fps}
=======
        id="CookerSafetyPlugThumb"
        component={CookerSafetyPlugThumb}
        width={1080}
        height={1920}
      />

      {/* --- Dark Psychology: Short #3 Sunk Cost Fallacy (1080x1920, 30fps) --- */}
      <Composition
        id="LeavePeoplePsycologyShort"
        component={LeavePeoplePsycologyShort}
        durationInFrames={leavePeopleTimeline.totalFrames}
        fps={leavePeopleTimeline.fps}
>>>>>>> 3a8c9ac5691646b8fb375fda16290d209d260d37
        width={1080}
        height={1920}
      />
      <Still
<<<<<<< HEAD
        id="OutcomeBiasShepherdThumb"
        component={OutcomeBiasShepherdThumb}
        width={1080}
        height={1920}
      />
      {/* --- Documentary Short: Parked Car AC / Carbon Monoxide Safety (1080x1920, 30fps, Zero Subtitles) --- */}
      <Composition
        id="ParkedCarACShort"
        component={ParkedCarACShort}
        durationInFrames={SLEEP_IN_CAR_TOTAL_FRAMES}
        fps={SLEEP_IN_CAR_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="ParkedCarACThumb"
        component={ParkedCarACThumb}
=======
        id="LeavePeoplePsycologyThumb"
        component={LeavePeoplePsycologyThumb}
>>>>>>> 3a8c9ac5691646b8fb375fda16290d209d260d37
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Psychological Reactance / Forbidden Gate Trap (1080x1920, 30fps) --- */}
      <Composition
        id="PsychologicalReactanceShort"
        component={PsychologicalReactanceShort}
        durationInFrames={psychologicalReactanceTimeline.totalFrames}
        fps={psychologicalReactanceTimeline.fps}
        width={1080}
        height={1920}
      />
      <Still
        id="PsychologicalReactanceThumb"
        component={PsychologicalReactanceThumb}
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Intermittent Reinforcement / Hot-Cold Addiction Trap (1080x1920, 30fps) --- */}
      <Composition
        id="IntermittentReinforcementShort"
        component={IntermittentReinforcementShort}
        durationInFrames={intermittentReinforcementTimeline.totalFrames}
        fps={intermittentReinforcementTimeline.fps}
        width={1080}
        height={1920}
      />
      <Still
        id="IntermittentReinforcementThumb"
        component={IntermittentReinforcementThumb}
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Strategic Silence / Stay Silent Control (1080x1920, 30fps) --- */}
      <Composition
        id="StrategicSilenceShort"
        component={StrategicSilenceShort}
        durationInFrames={strategicSilenceTimeline.totalFrames}
        fps={strategicSilenceTimeline.fps}
        width={1080}
        height={1920}
      />
      <Still
        id="StrategicSilenceThumb"
        component={StrategicSilenceThumb}
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Halo Effect / Hidden Red Flags (1080x1920, 30fps) --- */}
      <Composition
        id="HaloEffectShort"
        component={HaloEffectShort}
        durationInFrames={haloEffectTimeline.totalFrames}
        fps={haloEffectTimeline.fps}
        width={1080}
        height={1920}
      />
      <Still
        id="HaloEffectThumb"
        component={HaloEffectThumb}
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Jyada Safai Mat Do / Stop Over-Explaining (1080x1920, 30fps) --- */}
      <Composition
        id="JyadaSafaiMatDoShort"
        component={JyadaSafaiMatDoShort}
        durationInFrames={jyadaSafaiMatDoTimeline.totalFrames}
        fps={jyadaSafaiMatDoTimeline.fps}
        width={1080}
        height={1920}
      />
      <Still
        id="JyadaSafaiMatDoThumb"
        component={JyadaSafaiMatDoThumb}
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Zeigarnik Effect / Unfinished Loop (1080x1920, 30fps) --- */}
      <Composition
        id="ZeigarnikEffectShort"
        component={ZeigarnikEffectShort}
        durationInFrames={zeigarnikEffectTimeline.totalFrames}
        fps={zeigarnikEffectTimeline.fps}
        width={1080}
        height={1920}
      />
      <Still
        id="ZeigarnikEffectThumb"
        component={ZeigarnikEffectThumb}
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Catching Lies / Cognitive Load (1080x1920, 30fps) --- */}
      <Composition
        id="CaughtLieShort"
        component={CaughtLieShort}
        durationInFrames={caughtLieTimeline.totalFrames}
        fps={caughtLieTimeline.fps}
        width={1080}
        height={1920}
      />
      <Still
        id="CaughtLieThumb"
        component={CaughtLieThumb}
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Real Value / Benjamin Franklin Effect Short (1080x1920, 60fps) --- */}
      <Composition
        id="RealValuePsychologyShort"
        component={RealValuePsychologyShort}
        durationInFrames={RV_TOTAL_FRAMES}
        fps={RV_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="RealValuePsychologyThumb"
        component={RealValuePsychologyThumb}
        width={1080}
        height={1920}
      />
      {/* --- Dark Psychology: Ignore Trap Short (1080x1920, 60fps) --- */}
      <Composition
        id="IgnorePersonShort"
        component={IgnorePersonShort}
        durationInFrames={IGNORE_PERSON_TOTAL_FRAMES}
        fps={IGNORE_PERSON_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="IgnorePersonThumb"
        component={IgnorePersonThumb}
        width={1080}
        height={1920}
      />
      {/* --- Fraud Call Silent Bot Trap Short (1080x1920, 30fps) --- */}
      <Composition
        id="FraudCallShort"
        component={FraudCallShort}
        durationInFrames={FRAUD_CALL_TOTAL_FRAMES}
        fps={FRAUD_CALL_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="FraudCallThumb"
        component={FraudCallThumb}
        width={1080}
        height={1920}
      />
      {/* --- 180RS Chicken Thali 3 Kitchen Secrets (1080x1920, 60fps, 33.53s) --- */}
      <Composition
        id="ChickenThaliShort"
        component={ChickenThaliShort}
        durationInFrames={CHICKEN_THALI_TOTAL_FRAMES}
        fps={CHICKEN_THALI_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="ChickenThaliThumb"
        component={ChickenThaliThumb}
        width={1080}
        height={1920}
      />
      {/* --- Novel Facts: Overnight Phone Charging Battery Degradation (1080x1920, 30fps, 36.48s) --- */}
      <Composition
        id="OverchargingPhoneShort"
        component={OverchargingPhoneShort}
        durationInFrames={OVERCHARGING_TOTAL_FRAMES}
        fps={OVERCHARGING_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="OverchargingPhoneThumb"
        component={OverchargingPhoneThumb}
        width={1080}
        height={1920}
      />
      {/* --- Novel Facts: Airplane Bleed Hole Science Short (1080x1920, 30fps, 35.52s) --- */}
      <Composition
        id="AirplaneBleedHoleShort"
        component={AirplaneBleedHoleShort}
        durationInFrames={AIRPLANE_TOTAL_FRAMES}
        fps={AIRPLANE_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="AirplaneBleedHoleThumb"
        component={AirplaneBleedHoleThumb}
        width={1080}
        height={1920}
      />
      {/* --- Novel Facts: The Painkiller Trap Documentary Short (1080x1920, 60fps, 34.33s) --- */}
      <Composition
        id="ThePainkillerTrapShort"
        component={ThePainkillerTrapShort}
        durationInFrames={PK_TOTAL_FRAMES}
        fps={PK_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="ThePainkillerTrapThumb"
        component={ThePainkillerTrapThumb}
        width={1080}
        height={1920}
      />
      {/* --- Novel Facts: Reheated Cooking Oil Documentary Short (1080x1920, 60fps, 42.5s) --- */}
      <Composition
        id="ReheatedCookingOilShort"
        component={ReheatedCookingOilShort}
        durationInFrames={OIL_TOTAL_FRAMES}
        fps={OIL_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="ReheatedCookingOilThumb"
        component={ReheatedCookingOilThumb}
        width={1080}
        height={1920}
      />
      {/* --- Novel Facts: Winter Morning Walk Documentary Short (1080x1920, 60fps) --- */}
      <Composition
        id="WinterMorningWalkShort"
        component={WinterMorningWalkShort}
        durationInFrames={WINTER_TOTAL_FRAMES}
        fps={WINTER_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="WinterMorningWalkThumb"
        component={WinterMorningWalkThumb}
        width={1080}
        height={1920}
      />
      {/* --- Novel Facts: Rain Electric Wire Step Voltage Short (1080x1920, 60fps, Sharp Loop) --- */}
      <Composition
        id="ElectricWireShort"
        component={ElectricWireShort}
        durationInFrames={ELECTRIC_WIRE_TOTAL_FRAMES}
        fps={ELECTRIC_WIRE_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="ElectricWireThumb"
        component={ElectricWireThumb}
        width={1080}
        height={1920}
      />

      {/* --- Novel Facts: Gas Geyser Syndrome Documentary Short (1080x1920, 60fps) --- */}
      <Composition
        id="GasGeyserShort"
        component={GasGeyserShort}
        durationInFrames={GAS_GEYSER_TOTAL_FRAMES}
        fps={GAS_GEYSER_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="GasGeyserThumb"
        component={GasGeyserThumb}
        width={1080}
        height={1920}
      />

      {/* --- Reusable 2.5D Shorts Engine Showcase (1080x1920, 60fps, 10s) --- */}
      <Composition
        id="EngineShowcase"
        component={EngineShowcase}
        durationInFrames={ENGINE_SHOWCASE_FRAMES}
        fps={ENGINE_SHOWCASE_FPS}
        width={1080}
        height={1920}
      />
      {/* --- Episode: Doctor Doom Mask Mystery Short (1080x1920, 60fps) --- */}
      <Composition
        id="DoomMaskShort"
        component={DoomMaskShort}
        durationInFrames={DOOM_TOTAL_FRAMES}
        fps={60}
        width={1080}
        height={1920}
      />

      {/* --- Episode: Doctor Doom Mask Thumbnail Still (1080x1920 Cinema Poster) --- */}
      <Still
        id="DoomMaskThumb"
        component={DoomMaskThumb}
        width={1080}
        height={1920}
      />

      {/* --- Episode: DemoNoir (kinetic-noir) --- */}
      <Composition
        id="DemoNoirShort"
        component={DemoNoirShort}
        durationInFrames={DEMONOIR_TOTAL_FRAMES}
        fps={DEMONOIR_FPS}
        width={1080}
        height={1920}
      />
      <Still
        id="DemoNoirThumb"
        component={DemoNoirThumb}
        width={1080}
        height={1920}
      />

      {/* __AUTO_EPISODES__ */}

      {/* --- Episode: Last GTA Short (1080x1920 Broadcast Grade) --- */}
      <Composition
        id="LastGtaShort"
        component={LastGtaShort}
        durationInFrames={LAST_GTA_TOTAL_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* --- Episode: Last GTA Thumbnail Still (1080x1920 Cinema Poster) --- */}
      <Still
        id="LastGtaThumb"
        component={LastGtaThumb}
        width={1080}
        height={1920}
      />

      {/* Reusable Engine Compositions */}
      <Composition<any, VideoProjectConfig>
        id="YouTubeShort"
        component={YouTubeShort}
        durationInFrames={totalDuration}
        fps={fps}
        width={1080}
        height={1920}
        defaultProps={defaultProjectConfig}
        calculateMetadata={({ props }) => {
          const currentFps = props.fps || 30;
          return {
            durationInFrames: calculateTotalFrames(props.scenes, currentFps),
            fps: currentFps,
          };
        }}
      />

      <Still<any, VideoProjectConfig>
        id="Thumbnail"
        component={ShortThumbnail}
        width={1080}
        height={1920}
        defaultProps={defaultProjectConfig}
      />

      <Composition<any, ScenePreviewProps>
        id="ScenePreview"
        component={ScenePreviewComposition}
        durationInFrames={90}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          videoName: "placeholder",
          sceneId: "00_hook",
        }}
        calculateMetadata={calculateScenePreviewMetadata}
      />

      <Composition<any, VideoProjectConfig>
        id="YouTubeExplainer"
        component={YouTubeExplainer}
        durationInFrames={totalDuration}
        fps={fps}
        width={1920}
        height={1080}
        defaultProps={defaultProjectConfig}
        calculateMetadata={({ props }) => {
          const currentFps = props.fps || 30;
          return {
            durationInFrames: calculateTotalFrames(props.scenes, currentFps),
            fps: currentFps,
          };
        }}
      />
    </>
  );
};
