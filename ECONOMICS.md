# Color Wars Cast: economics

## 1. What one viewer costs

Where the numbers come from: Langfuse project `Streaming commentaor`, session (broadcast) ids `4cd7b73f-1bde-4cd7-b42d-8571b5f1c6dc` (Fenrir) and `9fb17d57-e59d-43f7-adf6-2921f32acff4` (Charon).
Game: `r01-s01` (red `Bot 4` vs blue `Bot 1`). Voice: `Fenrir`. Persona: `Dash`.

| Number                                   | Value    | Where I found it                                           |
| ---------------------------------------- | -------- | ---------------------------------------------------------- |
| Lines in the broadcast                   | 20       | Langfuse: `commentary-line` generations in the trace       |
| Cost per line (average)                  | $0.0100  | Langfuse: trace cost $0.1996 / 20 lines                    |
| Cost per game (one 2-minute broadcast)   | $0.20    | Langfuse: the trace's total cost, $0.1996                  |
| Latency (update to first audio, average) | 1,130 ms | Langfuse: the generations' latency                         |
| Audio seconds per game                   | 269 s    | Langfuse metadata `audioSeconds`, summed over the 20 lines |
| Cost per viewer-hour                     | $4.49    | $0.1996 x (60 / 2.67 game minutes)                         |

Which part costs the most: input audio. In the Fenrir run, 41,091 audio-in tokens cost $0.123 of the $0.200 total (62%). Audio out cost $0.046 (23%), text in $0.020 (10%) and thinking $0.010 (5%).
The commentator hears its own past lines again as input on every turn, so input grows during the game: the first line used 932 input tokens, the last line 6,101.

## 2. Two voices or two personas

I compared: two voices, Fenrir and Charon, with the same Dash persona, on the same game (`r01-s01`).

|                               | Option A: Fenrir                                               | Option B: Charon                                     |
| ----------------------------- | -------------------------------------------------------------- | ---------------------------------------------------- |
| Cost per game                 | $0.20                                                          | $0.18                                                |
| Cost per line                 | $0.0100                                                        | $0.0104                                              |
| Audio seconds per game        | 269                                                            | 238                                                  |
| Latency (average)             | 1,130 ms                                                       | 1,151 ms                                             |
| Which sounded better, and why | Fenrir: the "excitable" voice, which fits Dash and big moments | Charon: the "informative" voice, calmer and steadier |

Charon is cheaper per game ($0.177 vs $0.200, 11% less) because it said 17 lines and 238 seconds of audio instead of 20 lines and 269 seconds. Per second of audio the price is the same: $0.00074 for both. So the voice itself does not change the price; the length of the broadcast does. Latency is the same, about 1.1 seconds.
I chose Fenrir: an excited caller is the product, and for $0.02 more per game (about 2 cents on a $0.99 sale) the energy is worth it. The margin stays about 80%.

## 3. My price

Model (pick one): per viewer, pay per game.

|                                       | Value          |
| ------------------------------------- | -------------- |
| Price                                 | $0.99 per game |
| Cost to serve that unit               | $0.20          |
| Gross margin = (price - cost) / price | 80%            |

How I worked out the cost of one unit: one game is one broadcast of about 2.7 minutes, and the Fenrir trace in Langfuse cost $0.1996. At $0.99 the margin is (0.99 - 0.1996) / 0.99 = 79.8%. With Charon ($0.1768) it is 82.1%. A viewer-hour is about 22 games, so it costs $4.49 and brings in about $22.

Why a customer would pay this price: less than a dollar for a live caller who explains every swing, and the viewer pays only for the games they watch. Nobody pays for a month they do not use.

Pricing page: "Hear every game called live, like a real broadcast. $0.99 a game, and you only pay for the games you watch."

## 4. One residual risk

The cost per line rises as a game goes on, because the commentator re-hears all its past audio: input grew from 932 to 6,101 tokens per line in one 2.7-minute game. So a longer game, or a viewer who keeps one session open, costs more than my linear numbers say. I tested only 2-minute games. If games or sessions get 3 times longer, the cost could grow by more than 3 times and the margin shrinks. What I would do: start a new live session for each game, cap how long one session can run, and check the per-line cost in Langfuse on the longest games before launch.
