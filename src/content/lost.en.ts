// The LOST poster in English. The house is dry, worried, fond of whoever it is, and mostly concerned about the milk. How to read a line: lost.ts.
// The name above belongs to a friend: no "he" or "she", and the joke is on the evening, never on the person.
import type { Lines } from './lost';

export const EN: Lines = {
  title: 'LOST', if: 'If found: ', strip: 'No. 7', share: 'LOST: {name}. Last seen on this poster.',
  first: `
[sent:milk !gave #errand] Sent out for milk.
[sent:milk !gave #errand] Sent out for milk. Only milk.
[sent:milk !gave #errand] It was only for milk.
[sent:milk !gave #errand] Went to get milk. We don't need it now.
[sent:milk !gave #errand] Went out for milk. The shop is next door.
[sent:pate !gave #errand] Sent out for liver pâté.
[sent:bread !gave #errand] Sent out for bread. The good kind.
[sent:pencil !gave #errand] Sent out for one red pencil.
[sent:bulb !gave #errand] Sent out for a light bulb. In the dark.
[sent:postcard !gave #errand] Sent out for a postcard.
[gave:milk #errand] The milk got home. Alone.
[gave:bread #errand] The bread got home. Alone.
[gave:pate #errand] The liver pâté got home. Alone.
[gave !gave:milk !gave:bread !gave:pate #errand] The shopping got home. Alone.
[gave #errand] Dropped off the shopping. Kept walking.
[#said] Said "back in two minutes".
[#said] Said "I know a shortcut".
[#said] Said "don't wait up". We are up.
[#said] Last words: "I can see the house from here."
[#said] Last words: "How hard can it be?"
[!door #said] Said "I'm nearly there". Every time.
[#key] Has a key. The key was never the problem.
[] Has not noticed being lost.
[] Thinks it is the house that is lost.
[] Dinner was at seven. So were we.
[] Answers to anything but the phone.
[] The phone is on the kitchen table.
[] Left the house at a normal speed.
[] Only went out to get some air.
[] This is not the first time.
[] Was here a minute ago.
[!shoes #shoe] Wearing one shoe. We have the other one.
[!shoes #shoe] One shoe, one sock, no plan.
[shoes #shoe] Left with both shoes on, for once.
[door #doors] Came straight home. And straight past.
[door !doors2 #doors] Was home for a moment. Just the one.
[doors2 !doors3 #doors] Has been home twice tonight.
[doors3 #doors] Has been home {doors} times tonight.
[near #doors] Got within {cm} cm of the door.
[gag:spoon #key] Took a spoon. The key is still here.
[gag:doormat] Left with our doormat.
[gag:withThePost] Came with the post. Left with the post.
[gag:straightThrough #doors] In at the front, out at the back.
[gag:goodEvening] Said good evening to us. And left.
[gag:lace] Tied our shoelace to a lamp post.
[gag:birdBox] Tried to move in with some birds.
[gag:highDoor] Rang twice. Did not wait.
[gag:houseHasIt #hic] Gave us the hiccups. And left.
[gag:turnsRound] We only turned round for a second.
[gag:overRoof #doors] Went over the roof. There is a door.
[gag:otherSide] Was behind the tree. So were we.
[soon #time] Went out {t} seconds ago.
[long #time] Gone for {t} seconds. Long ones.
[long #time] Missing for {t} seconds. It feels longer.
[far] Took the long way home.
[big #hic] That noise earlier was a hiccup.
[hic20 #hic] {hic} hiccups so far. We are counting.
[water #hic] Has had a glass of water. It didn't help.
[boo #hic] Was cured for four seconds.
[saved !by:washing] Had a packed lunch. Landed on it.
[night2 #time] Went out yesterday.
`,
  middle: `
[by:bin] Last seen {n} m too far, / in a long talk with a bin.
[by:bin] Last seen {n} m too far, by a bin. / The bin would like to go home too.
[by:bin] Walked {n} m too far to meet a bin. / They are very close now.
[by:bin] There was one bin on that street. / It took {n} m to find it.
[by:bin !far] Got {n} m. Then there was a bin. / The bin had been there all along.
[by:lamp] Held up by a lamp post, {n} m too far. / It was worried too.
[by:lamp] A lamp post bent down to help, / {n} m too far. It did not help.
[by:lamp] Last seen {n} m too far, under a lamp. / So it wasn't too dark.
[by:lamp] Did not look up. {n} m too far. / The lamp post did not look down.
[by:washing] Last seen {n} m too far, in wet sheets. / They are not ours.
[by:washing] Walked into the washing, {n} m too far. / Has not come out the other side.
[by:washing] Found some trousers, {n} m too far. / They fit. That is all we know.
[by:bikes] Touched one bicycle, {n} m too far. / There were six.
[by:bikes] Parked {n} m too far, / between six bicycles. Not locked.
[by:bikes] Last seen {n} m too far, with six bicycles. / Has never owned a bicycle.
[by:hammock] Last seen {n} m too far, with Preben. / Preben was asleep. Was.
[by:hammock] Preben is awake. He sends his love. / He is {n} m too far as well.
[by:hammock] Somebody woke Preben, {n} m from here. / We are not naming names. See above.
[by:undrawn] Fell out of the picture, {n} m too far. / The hat is still in it.
[by:undrawn] There was a hole in the road at {n} m. / It is taken now.
[by:undrawn] The pavement stopped at {n} m. / Somebody didn't.
[by:cone] The hat met some family, {n} m too far. / These things take time.
[by:cone] At a family party, {n} m too far. / It is not our family. They are cones.
[by:cone cones #hic] Gave a traffic cone the hiccups. / It gave them back. {n} m too far.
[by:barrier] The road is closed at {n} m. / This has now been tested.
[by:barrier] Went to look at the roadworks. / Is part of them now. {n} m too far.
[by:barrier] Saw a sign at {n} m that said stop. / Stopped. We are quite proud.
[by:crossout] Walked into a mistake, {n} m too far. / For once, somebody else's.
[by:crossout] Last seen {n} m too far, with a horse. / Somebody has crossed out the horse.
[by:ducks] Joined a row of ducks, {n} m too far. / Is not very good at it.
[by:ducks] Gave way to some ducks at {n} m. / They are still going by.
[by:ducks] Sat down, {n} m too far. / The ducks are walking round.
[by:jogger] Met somebody out running, {n} m too far. / Only one of them meant to be there.
[by:jogger] Somebody said good morning at {n} m. / It was a bit early for that.
[by:jogger] {n} m too far, and then a runner. / It was not a race. There was a loser.
[word] Walked into a word, {n} m too far. / It was spelt right, too.
[slipped #hic] Held it in for as long as possible. / That was {n} m too far.
[pic:bed] Has a perfectly good bed at home. / This one is Preben's.
[pic:bed] Last seen in a hammock. / There is somebody else in the hammock.
[pic:hats] Went out with one hat. / Has been seen with {hats}.
[pic:hats] The other hats are not ours. / We only have the one hook.
[pic:horse] Last seen on a horse, facing backwards. / We do not have a horse.
[pic:door] This was {now} cm from the door. / We had the light on and everything.
[pic:door] This is as close as it got. / We had already put the kettle on.
[pic:door] Here you can see the door. / From here it goes wrong. {n} m wrong.
[pic:lids] Is getting home by bin. / {lids} so far, without touching the ground.
[pic:big #hic] This is a hiccup. You may have heard it. / They heard it {n} m from here.
[pic:ducks] The ducks looked up. / They have seen a lot. Not this.
[pic:friend] Preben is walking along, to help. / Preben is asleep, and is doing better.
[pic:hand] Somebody drew a door, to help. / It was nearly a good idea.
[left !pic:door] Sat down {left} m before the door. / We could see each other.
[doors3 #doors] Passes by every half a minute. / {n} m now. We have stopped waving.
[near !pic:door #doors] Was {cm} cm from the door. / Is now {n} m from the door.
[door #doors] Walked {n} m past the right house. / It was the one with the light on.
[startle !by:lamp] A lamp post got a fright on the way. / It would like an apology.
[bikes !by:bikes] Six bicycles fell over on the way. / We are not saying anything.
[record] {n} m. Further than ever. / We don't know whether to clap.
[hello !by:jogger] Was told good morning on the way. / Took it badly.
[slip #hic] Tried to hold it in. / The neighbours heard how that went.
[] Last seen {n} m too far. Asleep. / Please walk past quietly.
[] {n} m too far, and not far enough / to be anywhere else.
[] Was meant to stop at number 7. / Stopped at {n} m.
`,
  found: `
[empty sent:milk] ask about the milk.
[empty sent:milk =sent:milk] bring milk. You're out anyway.
[empty =sent:milk] check the pockets for milk.
[empty] don't mention the shopping.
[has:milk] keep. But bring the milk.
[has:milk] the milk goes in the fridge.
[has:milk] milk first. Then the rest.
[has:bread] keep. But bring the bread.
[has:pate] keep. But bring the liver pâté.
[has:pencil] hands off the red pencil.
[has:bulb] careful. There is a light bulb.
[has:postcard] it says where on the postcard.
[gave:milk =gave:milk] no hurry. We have the milk.
[gave =gave] no hurry. We have the shopping.
[!pic:door] turn round. Push gently.
[] turn round once. Not twice.
[] point at number 7.
[] this way up.
[] keep upright.
[] leave the hat on.
[] say that we're not angry.
[] stay there. We are hopping over.
[] we're the one with the light on.
[] go left, then stop. Then stop.
[] one of you hold the door.
[] please do not feed. There's dinner.
[] keep warm. Do not shake.
[] don't ask. We already did.
[!boo #hic] say boo.
[!boo #hic] don't say boo. We've tried.
[#hic] hold your breath. Both of you.
[!shoes #shoe] we have the other shoe.
[=gag:doormat] we'd like the doormat back.
[=gag:spoon] bring the spoon as well.
[=gag:withThePost] fits through the letter box.
[=gag:highDoor] ring once. Then wait.
[=gag:birdBox] the birds want a word.
[=gag:overRoof] use the door this time.
[=gag:lace] bring scissors.
[=door] stop at the door. Not after.
[=near] it was only {cm} cm.
[=pic:door] a little further. Then stop.
[=by:bin] the bin stays there.
[=by:bin] one of them is a bin. Not that one.
[=by:lamp] be nice to the lamp post.
[=by:washing] the trousers are not ours.
[=by:bikes] ring once.
[=by:hammock] do not wake Preben again.
[=pic:bed] do not wake Preben.
[=by:undrawn] bring a rope.
[=by:undrawn] it's quiet down there. Wave.
[=by:cone] the one with legs is ours.
[=by:barrier] dig carefully.
[=by:crossout] the horse is not ours.
[=pic:horse] we'd like to meet the horse.
[=by:ducks] count the ducks first.
[=by:jogger] walk. Don't run.
[=word] read it aloud.
[=pic:hats] one hat is enough.
[=pic:lids] don't clap. It only gets worse.
[=pic:friend] bring both. Quietly.
[=startle] say sorry to the lamp post.
[=water #hic] no more water, thank you.
[left =left] it only needs a little push.
[night2] it's tomorrow. Break it gently.
[place:5] there will be breakfast.
`,
  whole: `
[tonight:moon] There was one witness. The moon. / It came down to have a better look. / Now it has the hiccups too. / the moon goes back up.
[tonight:moon] The moon was asked to keep an eye out. / It kept both of them out. / Neither of them was on the road. / look up. Say thank you.
[tonight:other door] Two of them went out tonight. / One was upside down. That one got home. / Ours is {n} m too far. / this way up.
[tonight:other door] The other one out tonight got home. / Upside down, and still home first. / Ours is {n} m too far. / this way up.
[tonight:other !door] There are two of them out tonight. / One is upside down. / We are fairly sure ours is the other one. / this way up.
[tonight:snow] There were footprints in the snow. / One shoe, one sock, for {n} m. / Then one large shape. / shake off the snow. Bring in.
[tonight:snow door] We followed the tracks in the snow. / They go right up to our door. / Then they go over us. / dry before use.
[tonight:turned] Went the other way tonight. / It turns out we are not there either. / Not for the first {n} m. / no, the other other way.
[tonight:swapped] Is at home, for once. / It is the house that is out. / Last seen {n} m too far, on one shoe. / the house. It says 7 on it.
[tonight:none] Had no hiccups. Walked straight home. / It was the wrong home. / Preben says it was a nice visit. / it's one door along.
[tonight:dark] There has been a power cut. / We heard a hiccup. Then a bump. / Then "sorry". / feel for the hat.
[tonight:dark] This was written in the dark. / We hope it is the right way up. / Last heard {n} m too far. / say something. So will we.
[tonight:bed] The artist has gone to bed. / This is as far as the picture got. / There was going to be a hat, {n} m off. / draw a line home.
[tonight:glasses] Found some glasses and put them on. / Now there are two of everything. / Both of them are {n} m too far. / we only need one back.
[tonight:tidy] Somebody has tidied up. / Everything is back where it belongs. / One thing is {n} m from where it belongs. / put back.
[tonight:hush woken] Please read this quietly. / They had only just gone to sleep. / {woken} of them are up again. / shh.
[tonight:hush !woken] Please read this quietly. / They have only just gone to sleep. / One of them on the pavement. {n} m off. / shh.
[tonight:birthday] The hat had a birthday. / It was only going to be close family. / Now there are {hats} hats, and no sign of legs. / save us some cake.
[tonight:ducks] The ducks are moving house. / Somebody offered to help carry. / The ducks have arrived. {n} m ago. / look between the ducks.
[tonight:morning] It is morning already. / We kept dinner warm. Now it's breakfast. / Last seen {n} m too far. / two eggs. Ask how.
[tonight:laundry] Washing day. Everything is out. / So is one of us. {n} m out. / Only one sock came back. / hang up to dry.
[tonight:glasswater water] Everybody put out a glass of water. / It was kindly meant. / It is louder now, and {n} m away. / thank you. No more water.
[tonight:digging] They are digging up the street. / They do not know why. / Somebody {n} m too far has gone to ask. / look down first.
[tonight:hurry] No time to write much. / Went out. Went past. {n} m. / We have to run, there's only one sho / plea
[tonight:bins] Somebody put the bins out early. / One of us never came back in. / {n} m of bins. We have looked in most. / it's the one with the hat.
[tonight:family] Preben has family staying. / They have counted. There's one too many. / {n} m too far, and sound asleep. / Preben says one more is fine.
[tonight:turned] Turned round and went the other way. / That made it {n} m too far / in a completely new direction. / turn round. No, not like that.
[tonight:swapped] Put the kettle on and waited by the door. / The house never came home. / It was seen {n} m too far. Hopping. / it is red, and it worries.
[tonight:none] No hiccups tonight. We were so happy. / The key went in. The door opened. / It was Preben's door. / one door along, please.
[tonight:dark empty sent:milk] Power cut. Nobody can see a thing. / That has never made a difference before. / {n} m too far, by ear. / bring a candle. And milk.
[tonight:bed] There was going to be a picture here. / Then the artist went to bed. / So would we, if everybody were home. / good night.
[tonight:glasses] Somebody has lost a pair of glasses. / Somebody has found them. / Now somebody is {n} m too far. / the glasses are not ours.
[tonight:tidy] The whole street has been tidied. / We know where everything is now. / Nearly everything. / second shelf, on the left.
[tonight:hush woken] This poster is whispering. / The hiccups were not. / {woken} windows have their light on now. / tiptoe.
[tonight:birthday hats3] Went to a birthday party for a hat. / Left with {hats} hats. / Nobody has asked for them back. / you may keep one.
[tonight:ducks] The ducks are moving. All of them. / Somebody held the door for them. / That was {n} m ago. / the ducks say thank you.
[tonight:morning !shoes] Good morning. / Went out last night. Still going. / {n} m too far, in yesterday's sock. / good morning.
[tonight:laundry] We have washed everything we could find. / We could not find everybody. / Try the line {n} m from here. / 40 degrees. Do not spin.
[tonight:glasswater water] The street has tried water. / Then it tried more water. / The hiccup is {n} m away, and doing well. / try giving it a fright.
[tonight:digging by:undrawn] The street is full of holes tonight. / We have looked down most of them. / One of them hiccuped. / bring a ladder.
[tonight:hurry] The house has a lot on tonight. / This poster took four seconds. / The walk took {t}. They were long ones. / quickly, please.
[tonight:bins] The bins go out tomorrow. / Somebody went to make sure. / Is {n} m past sure by now. / not for collection.
[tonight:family] Preben's whole family is here tonight. / They are all asleep in the street. / One of them is not a Preben. / wake the one with the cone.
[horse] Has found other transport. / It was crossed out, so nobody was using it. / Last seen facing the wrong way. / let the horse decide.
[friend] Preben walks in his sleep. / Somebody went with him, wide awake. / Only one of them found the door. / ask Preben the way.
[hand] We had a door ready. / The artist drew one that was closer. / You can't argue with that. / not that door.
[night2 !evening] This is the second night. / We have turned the light off and on again. / You can't see it from {n} m. / start walking. We'll meet you.
[horse] Left on a horse. Facing backwards. / The horse had been crossed out. / They both looked very happy. / keep the horse.
[friend] Preben went along, to be on the safe side. / Preben was asleep the whole way. / Preben is home. / try it with eyes shut.
[hand] Somebody drew a door, to help. / It was a very good door. / It led {n} m too far. / use the other door.
[night2 !evening] Went out yesterday evening. / We have put up a new poster. / Only the number is new: {n} m. / it is tomorrow. Break it gently.
`,
  notes: `
[] nice hat
[] seen. said hello
[] that's my wall
[] is this still going on?
[] it's a good picture
[] not me. /the bin
[!shoes #shoe] what about the shoe?
[] which way?
[] have you tried the door?
[] we know that hiccup
[] hi from Preben
[by:lamp] sorry. /the lamp post
[by:ducks] quack
[by:bikes] whose bike is this?
[] good luck
[door] past my window too. twice
[doors2] again?
`,
};
