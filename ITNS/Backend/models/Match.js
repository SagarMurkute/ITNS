import { Schema, model } from 'mongoose';

const BatsmanPerformanceSchema = new Schema({
  playerId: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
  name: { type: String, required: true },
  runs: { type: Number, default: 0 },
  balls: { type: Number, default: 0 },
  fours: { type: Number, default: 0 },
  sixes: { type: Number, default: 0 },
  strikeRate: { type: Number, default: 0 },
  isOut: { type: Boolean, default: false },
  dismissalInfo: { type: String, default: '' }
}, { _id: false });

const BowlerPerformanceSchema = new Schema({
  playerId: { type: Schema.Types.ObjectId, ref: 'Player', required: true },
  name: { type: String, required: true },
  overs: { type: Number, default: 0 },
  maidens: { type: Number, default: 0 },
  runsConceded: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  economy: { type: Number, default: 0 }
}, { _id: false });

const InningsSchema = new Schema({
  teamName: { type: String, required: true },
  runs: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  overs: { type: Number, default: 0 },
  extras: {
    wides: { type: Number, default: 0 },
    noBalls: { type: Number, default: 0 },
    byes: { type: Number, default: 0 },
    legByes: { type: Number, default: 0 },
    total: { type: Number, default: 0 }
  },
  batsmen: [BatsmanPerformanceSchema],
  bowlers: [BowlerPerformanceSchema],
  fallOfWickets: [{
    score: { type: Number },
    wickets: { type: Number },
    overs: { type: Number },
    batsmanName: { type: String }
  }]
}, { _id: false });

const CommentarySchema = new Schema({
  over: { type: Number, required: true },
  ball: { type: Number, required: true },
  event: { type: String, enum: ['run', 'boundary', 'wicket', 'extra', 'dot'], required: true },
  scoreText: { type: String, required: true },
  description: { type: String, required: true }
}, { _id: false });

const MatchSchema = new Schema({
  title: { type: String, required: true },
  format: { type: String, enum: ['Test', 'ODI', 'T20'], required: true },
  type: { type: String, enum: ['International', 'Domestic', 'IPL'], required: true },
  status: { type: String, enum: ['Upcoming', 'Live', 'Completed'], default: 'Upcoming' },
  venue: { type: String, required: true },
  teams: {
    teamA: { type: String, required: true },
    teamB: { type: String, required: true }
  },
  currentInningsIndex: { type: Number, default: 0 },
  innings: [InningsSchema],
  liveState: {
    currentBatsmen: [{
      playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
      name: { type: String },
      runs: { type: Number },
      balls: { type: Number },
      fours: { type: Number },
      sixes: { type: Number },
      strikeRate: { type: Number },
      isStriker: { type: Boolean }
    }],
    currentBowler: {
      playerId: { type: Schema.Types.ObjectId, ref: 'Player' },
      name: { type: String },
      overs: { type: Number },
      maidens: { type: Number },
      runsConceded: { type: Number },
      wickets: { type: Number },
      economy: { type: Number }
    },
    partnership: {
      runs: { type: Number, default: 0 },
      balls: { type: Number, default: 0 }
    }
  },
  commentary: [CommentarySchema]
}, { timestamps: true });

export default model('Match', MatchSchema);