// The LOST poster in English. The house is dry, worried, fond of whoever it is, and mostly concerned about the milk. How to read a line: lost.ts.
// The name above belongs to a friend: no "he" or "she", and the joke is on the evening, never on the person.
import type { Lines } from './lost';

export const EN: Lines = {
  title: 'LOST', if: 'If found: ', strip: 'No. 7', share: 'LOST: {name}. Last seen on this poster.',
  first: `
[sent:milk !gave #errand] Sent out for milk.
[sent:milk !gave #errand] Sent out for milk. Only milk.
[sent:milk !gave #errand] It was one pint of milk.
[sent:milk !gave #errand] Went for milk. We take our tea black now.
[sent:milk !gave #errand] Went out for milk. The shop is next door.
[sent:pate !gave #errand] Sent out for liver pâté.
[sent:bread !gave #errand] Sent out for bread. The good kind.
[sent:pencil !gave #errand] Sent out for one red pencil.
[sent:bulb !gave #errand] Sent out for a light bulb. In the dark.
[sent:postcard !gave #errand] Sent out for a postcard. Nothing has come.
[gave:milk #errand] The milk got home. Alone.
[gave:bread #errand] The bread got home. Alone.
[gave:pate #errand] The liver pâté got home. Alone.
[gave !gave:milk !gave:bread !gave:pate #errand] The shopping got home. Alone.
[gave #errand] Dropped off the shopping. Kept walking.
[#said] Said "two minutes". Did not say which.
[#said] Said "I know a shortcut".
[#said] Said "don't wait up". We are up.
[#said] Last words: "I can see the house from here."
[#said] Last words: "How hard can it be?"
[!door #said] Said "I'm nearly there". Every time.
[#key] Has a key. The key was never the problem.
[] Has not noticed being lost.
[] Not lost. Just somewhere else.
[] Thinks it is the house that is lost.
[] Comes when called. Then goes past.
[] Friendly. Will talk to anything.
[] Dinner was at seven. So were we.
[] We rang. The phone is on our table.
[] Left the house at a normal speed.
[] Went out for some air. Took all of it.
[] Was here a minute ago.
[!shoes #shoe] Wearing one shoe. We have the other one.
[!shoes #shoe] One shoe, one sock, no plan.
[shoes #shoe] Left with both shoes on, for once.
[door #doors] Came straight home. And straight past.
[door !doors2 #doors] Was home for a moment. Just the one.
[doors2 !doors3 #doors] Has been home twice tonight.
[doors3 #doors] Has been home {doors} times tonight.
[near #doors] Was {cm} cm from the door. We saw it.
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
[far] Took the long way home. Is still taking it.
[big #hic] That noise earlier was a hiccup.
[hic20 #hic] {hic} hiccups so far. We are counting.
[water #hic] Has had a glass of water. It didn't help.
[boo #hic] Had no hiccups for four seconds.
[saved !by:washing] Had a packed lunch. Landed on it.
[night2 #time] Went out yesterday. For two minutes.
`,
  middle: `
[by:bin] Last seen {n} m past the front door, / in a long talk with a bin.
[by:bin] Last seen beside a bin. / The bin would like to go home too.
[by:bin] Walked {n} m too far to meet a bin. / They are very close now.
[by:bin] There was one bin on the whole street. / It took {n} m to find it.
[by:bin] Got {n} m. Then there was a bin. / The bin had been there all day.
[by:lamp] Held up by a lamp post, {n} m too far. / It was worried too.
[by:lamp] A lamp post bent down to help. / It did not help.
[by:lamp] Last seen {n} m from here, under a lamp. / So it wasn't too dark.
[by:lamp] Did not look up. / The lamp post did not look down.
[by:washing] Last seen in wet sheets, {n} m too far. / They are not our sheets.
[by:washing] Walked into somebody's washing. / Has not come out the other side.
[by:washing] Found some trousers {n} m from here. / They fit. That is all we know.
[by:bikes] Touched one bicycle. / There were six.
[by:bikes] Parked {n} m past the front door, / between six bicycles. Not locked.
[by:bikes] Last seen with six bicycles. / Has never owned a bicycle.
[by:hammock] Last seen {n} m too far, with Preben. / Preben was asleep. Was.
[by:hammock] Woke a man called Preben. / They are getting on very well.
[by:hammock] Somebody woke Preben. / We are not naming names. See above.
[by:undrawn] Is on the way out of the picture. / The hat would rather stay.
[by:undrawn] There was a hole in the road at {n} m. / It is taken now.
[by:undrawn] The pavement stopped at {n} m. / Somebody didn't.
[by:cone] The hat ran into family, {n} m from here. / These things take time.
[by:cone] At a family party, {n} m too far. / It is not our family. They are cones.
[by:cone cones #hic] Gave a traffic cone the hiccups. / The cone gave them back.
[by:barrier] The road is closed at {n} m. / This has now been tested.
[by:barrier] Stopped to look at the roadworks. / Is part of them now.
[by:barrier] Walked into some roadworks at {n} m. / The roadworks were there first.
[by:crossout] Walked into a mistake, {n} m too far. / It was not one of ours.
[by:crossout] Last seen {n} m from here, with a horse. / Somebody has crossed out the horse.
[by:ducks] Joined a row of ducks. / Is not very good at it.
[by:ducks] Gave way to some ducks at {n} m. / They are still going by.
[by:ducks] Sat down {n} m past the front door. / The ducks are walking round.
[pic:belly belly] Crossed something tall, stomach first. / Says that was the plan.
[belly] Got over the hard part. / Mainly with the buttons.
[pic:waltz waltz] Last seen dancing with a jogger. / The jogger was only trying to get past.
[waltz] Had one waltz on the pavement. / There was no music.
[look] Walked straight over a hole. / Nobody has mentioned it.
[duckling] Jumped a whole family of ducks. / The ducks were not consulted.
[ear] Hiccuped in the ear of a lamp post. / It says it is fine. Very loudly.
[by:jogger] Met somebody out running, {n} m too far. / Only one of them meant to be there.
[by:jogger] Somebody said good morning. / It was a bit early for that.
[by:jogger] Came into contact with exercise. / It was over quickly.
[by:sprinkler] Slipped where the lawn was being watered. / The lawn is plastic.
[by:sprinkler] Last seen {n} m from home, freshly watered. / Has not grown.
[by:cat] Fell over a cat, {n} m from home. / The cat slept through it.
[by:cat] Last seen beside a cat. / The cat says they have never met.
[word] Walked into a word, {n} m from here. / It was spelt right, too.
[pic:bed] Has a perfectly good bed at home. / This one is Preben's.
[pic:bed] Last seen in a hammock. / There was already somebody in it.
[pic:hats] Went out with one hat. / Has been seen with {hats}.
[pic:hats] The other hats are not ours. / We only have the one hook.
[pic:hats] Has started collecting hats. / We don't know who to ring about that.
[pic:horse] Last seen on a horse, facing backwards. / We do not have a horse.
[pic:door] This was {now} cm from the door. / We had the light on and everything.
[pic:door] This is as close as it got. / We had already put the kettle on.
[pic:door] Here you can see the door. / From here it goes wrong. {n} m wrong.
[pic:door] The key was {now} cm from the lock. / Then came the hiccup.
[pic:lids] Is getting home by bin. / {lids} so far, without touching the ground.
[pic:lids] The pavement was free. / Somebody preferred the bins.
[pic:big #hic] This is a hiccup. You may have heard it. / They heard it {n} m from here.
[pic:big] Was on the pavement a second ago. / Will be back on it in a second.
[pic:big] Easy to find. / Listen. Then look up.
[pic:ducks] The ducks looked up. / They have seen a lot. Not this.
[pic:ducks] Some ducks were crossing the road. / Somebody was crossing the ducks.
[pic:friend] Preben came along, to help. / Preben is asleep, and is doing better.
[pic:friend] The one with the beard is Preben. / He is asleep. He knows the way.
[pic:hand] Somebody drew a door, to help. / It was nearly a good idea.
[pic:moon] Last seen in front of the moon. / The moon had come down to look.
[left pic:fall] Sat down {left} m before the door. / We could see each other.
[doors3 #doors] Passes by twice a minute. / We have stopped waving.
[near !pic:door #doors] Was {cm} cm from the door. / Is now {n} m from the door.
[door !pic:door #doors] Walked {n} m past the right house. / It was the one with the light on.
[startle !by:lamp] A lamp post got a fright on the way. / It would like an apology.
[bikes !by:bikes] Six bicycles fell over on the way. / We are not saying anything.
[record] {n} m. Further than ever. / We don't know whether to clap.
[slip #hic] Tried to hold in a hiccup. / The neighbours heard how that went.
[kind:trip pic:fall] Last seen {n} m from here. Asleep. / Please walk past quietly.
[!pic:door] The house is {n} m back. / We have tried shouting.
[!pic:door] Was meant to stop at number 7. / Is {n} m into the other numbers.
[!pic:door] Every time we look, it is further. / At the moment it is {n} m.
`,
  found: `
[sent:milk !gave:milk =sent:milk] keep them. Bring the milk.
[empty sent:milk =sent:milk] bring milk. You're out anyway.
[empty sent:milk =sent:milk] look under the hat for milk.
[empty sent:milk] ask about the milk.
[empty] don't mention the shopping.
[has:milk] milk first. Then the rest.
[has:milk] the milk goes in the fridge.
[has:bread] keep them. Bring the bread.
[has:pate] keep them. Bring the liver pâté.
[has:pencil] hands off the red pencil.
[has:bulb] careful. There is a light bulb.
[has:postcard] the address is on the postcard.
[gave:milk =gave:milk] no hurry. We have the milk.
[gave =gave] no hurry. We have the shopping.
[!pic:door] turn round. Push gently.
[] turn round once. Not twice.
[] point at number 7.
[] keep upright.
[] wipe feet and return.
[] say that we're not angry.
[] stay there. We are hopping over.
[] we're the one with the light on.
[] go left, then stop. Then stop.
[] one holds the door. One pushes.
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
[=gag:birdBox] the birds would like some sleep.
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
[=by:undrawn] pull. The hat comes off.
[=by:cone] the one with legs is ours.
[=by:barrier] dig carefully.
[=by:crossout] the horse is not ours.
[=pic:horse] we'd like to meet the horse.
[=by:ducks] count the ducks first.
[=belly] this side up.
[=waltz] the next dance is ours.
[=look] do not say "hole".
[=duckling] the ducks have questions.
[=ear] say sorry. In its other ear.
[=by:jogger] walk. Don't run.
[=by:sprinkler] wait until the water stops.
[=by:cat] don't feed the cat.
[=word] read it aloud.
[=pic:hats] one hat is enough.
[=pic:lids] don't clap. It only gets worse.
[=pic:big] wait underneath.
[=pic:friend] bring both. Quietly.
[=startle] say sorry to the lamp post.
[=water #hic] no more water, thank you.
[left =left] it only needs a little push.
[night2 #time] it's tomorrow. Break it gently.
[place:5] there is breakfast.
`,
  whole: `
[tonight:moon] There was one witness. The moon. / It came down to have a better look. / Now it has the hiccups too. / the moon goes back up.
[tonight:moon] The moon was asked to keep an eye out. / It kept both of them out. / Neither of them was on the road. / look up. Say thank you.
[tonight:other door] Two of them went out tonight. / One was upside down. That one got home. / Ours is {n} m too far. / this way up.
[tonight:other door] The other one out tonight got home. / Upside down, and still home first. / Ours is {n} m too far. / this way up.
[tonight:other !door] There are two of them out tonight. / One is upside down. / We are fairly sure ours is the other one. / this way up.
[tonight:snow] There were footprints in the snow. / One shoe, one sock, for {n} m. / Then one whole person. / shake off the snow. Bring in.
[tonight:snow door] We followed the tracks in the snow. / They go right up to our door. / Then they go over us. / dry before use.
[tonight:turned] Went the other way tonight. / It turns out we are not there either. / Not for the first {n} m. / no, the other other way.
[tonight:swapped] Is at home, for once. / It is the house that is out. / Last seen {n} m from here, on one shoe. / the house. It says 7 on it.
[tonight:none] Had no hiccups. Walked straight home. / It was the wrong home. / Preben says it was a nice visit. / it's one door along.
[tonight:dark] There has been a power cut. / We heard a hiccup. Then a bump. / Then "sorry". / feel for the hat.
[tonight:dark] This was written in the dark. / We hope it is the right way up. / Last heard {n} m from here. / say something. So will we.
[tonight:bed] The artist has gone to bed. / This is as far as the picture got. / The rest of the way is {n} m. / draw a line home.
[tonight:glasses] Found some glasses and put them on. / Now there are two of everything. / Both of them are {n} m too far. / we only need one back.
[tonight:tidy] Somebody has tidied up. / Everything is back where it belongs. / One thing is {n} m from where it belongs. / put back.
[tonight:hush woken] Please read this quietly. / They had only just gone to sleep. / {woken} of them are up again. / shh.
[tonight:hush !woken] Please read this quietly. / They have only just gone to sleep. / One of them on the pavement. {n} m off. / shh.
[tonight:birthday] The hat had a birthday party. / It was only going to be close family. / Now there are {hats} hats, and nobody will leave. / save us some cake.
[tonight:ducks] The ducks are moving house. / Somebody offered to help carry. / The ducks have arrived. {n} m ago. / look between the ducks.
[tonight:morning] It is morning already. / We kept dinner warm. Now it's breakfast. / Last seen {n} m from the table. / two eggs. Ask how.
[tonight:laundry] Washing day. Everything is out. / So is one of us. {n} m out. / Only one sock came back. / hang up to dry.
[tonight:glasswater water] Everybody put out a glass of water. / It was kindly meant. / It is louder now, and {n} m away. / thank you. No more water.
[tonight:digging] They are digging up the street. / They do not know why. / Somebody went to ask. That was {n} m ago. / look down first.
[tonight:hurry] No time to write much. / Went out. Went past. {n} m. / We have to run, there's only one sho / plea
[tonight:bins] Somebody put the bins out early. / One of us never came back in. / {n} m of bins. We have looked in most. / it's the one with the hat.
[tonight:family] Preben has family staying. / They have counted. There's one too many. / {n} m too far, and sound asleep. / Preben says one more is fine.
[tonight:turned] Turned round and went the other way. / That made it {n} m too far / in a completely new direction. / turn round. No, not like that.
[tonight:swapped] Put the kettle on and waited by the door. / The house never came home. / It was seen {n} m too far. Hopping. / it is red, and it worries.
[tonight:none] No hiccups tonight. We were so happy. / The key went in. The door opened. / It was Preben's door. / one door along, please.
[tonight:dark empty sent:milk] Power cut. Nobody can see a thing. / That has never made a difference before. / It sounds like {n} m from here. / bring a candle. And milk.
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
[tonight:hurry] The house has a lot on tonight. / This poster took four seconds. / The walk took {t}. We counted. / quickly, please.
[tonight:bins] The bins go out tomorrow. / Somebody went to make sure. / Is {n} m past sure by now. / not for collection.
[tonight:family] Preben's whole family is here tonight. / They are all asleep in the street. / One of them is not a Preben. / wake the one with the cone.
[pic:horse] Has found other transport. / It was crossed out, so nobody was using it. / Last seen facing the wrong way. / let the horse decide.
[pic:friend] Preben walks in his sleep. / Somebody went with him, wide awake. / Only one of them found the door. / ask Preben the way.
[pic:hand] We had a door ready. / The artist drew one that was closer. / You can't argue with that. / not that door.
[night2 !evening] This is the second night. / We have turned the light off and on again. / You can't see it from {n} m. / start walking. We'll meet you.
[pic:horse] Left on a horse. Facing backwards. / The horse had been crossed out. / They both looked very happy. / keep the horse.
[pic:friend] Preben went along, to be on the safe side. / Preben was asleep the whole way. / Preben is home. / try it with eyes shut.
[pic:hand] Somebody drew us a door. / It was a very good door. / It led {n} m too far. / use the other door.
[night2 !evening] Went out yesterday evening. / We have put up a new poster. / Only the number is new: {n} m. / it is tomorrow. Break it gently.
`,
  notes: `
[] nice hat
[] seen. said hello
[] that's my wall
[] is this still going on?
[] it's a good picture
[] not me – the bin
[!shoes #shoe] what about the shoe?
[] which way?
[] tried the door?
[] we know that hiccup
[] hi from Preben
[by:lamp] sorry – the lamp post
[by:ducks] quack
[by:bikes] whose bike is this?
[] good luck
[door] past me too. twice
[doors2] again?
`,
};
