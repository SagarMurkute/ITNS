import { Schema, model } from 'mongoose';

const FormatStatsSchema = new Schema({
  matches: { type: Number, default: 0 },
  runs: { type: Number, default: 0 },
  highestScore: { type: Number, default: 0 },
  average: { type: Number, default: 0 },
  strikeRate: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  economy: { type: Number, default: 0 },
  fiveWickets: { type: Number, default: 0 }
}, { _id: false });

const PlayerSchema = new Schema({
  name: { type: String, required: true },
  role: { type: String, enum: ['Batsman', 'Bowler', 'All-Rounder', 'Wicket-Keeper'], required: true },
  battingStyle: { type: String, required: true },
  bowlingStyle: { type: String, default: 'N/A' },
  country: { type: String, required: true },
  rankings: {
    batting: { type: Number, default: null },
    bowling: { type: Number, default: null },
    allRounder: { type: Number, default: null }
  },
  stats: {
    test: { type: FormatStatsSchema, default: () => ({}) },
    odi: { type: FormatStatsSchema, default: () => ({}) },
    t20i: { type: FormatStatsSchema, default: () => ({}) }
  }
}, { timestamps: true });

export default model('Player', PlayerSchema);