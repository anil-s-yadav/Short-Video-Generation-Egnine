import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(90);
Config.setPixelFormat("yuv420p");
Config.setOverwriteOutput(true);
Config.setCodec("h264");
Config.setCrf(19);
Config.setX264Preset("veryfast");
Config.setHardwareAcceleration("if-possible");
