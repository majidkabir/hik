// The LOST poster in Danish. Its own jokes, not those of the English one. How to read a line: lost.ts.
// Ingen "han" eller "hun" om den, der er væk: navnet tilhører en ven. Vi driller aftenen, ikke personen.
import type { Lines } from './lost';

export const DA: Lines = {
  title: 'SAVNET', if: 'Ved fund: ', strip: 'Nr. 7', share: 'SAVNET: {name}. Sidst set på dette opslag.',
  first: `
[sent:milk !gave #errand] Skulle bare hente mælk.
[sent:milk !gave #errand] Gik efter mælk. Butikken er på hjørnet.
[sent:milk !gave #errand] Der stod kun mælk på sedlen.
[sent:milk !gave #errand] Det var én liter mælk.
[sent:milk !gave #errand] Skulle hente mælk. Vi drikker sort kaffe nu.
[sent:pate !gave #errand] Skulle bare hente leverpostej.
[sent:pate !gave #errand] Leverpostejen er heller ikke set.
[sent:bread !gave #errand] Skulle hente brød. Det gode.
[sent:pencil !gave #errand] Skulle hente én rød blyant.
[sent:bulb !gave #errand] Gik ud efter en pære. I mørke.
[sent:postcard !gave #errand] Skulle hente et postkort. Vi har intet hørt.
[gave:milk #errand] Mælken kom hjem. Alene.
[gave:bread #errand] Brødet kom hjem. Alene.
[gave:pate #errand] Leverpostejen kom hjem. Alene.
[gave !gave:milk !gave:bread !gave:pate #errand] Varerne kom hjem. Kun varerne.
[gave #errand] Afleverede varerne og gik igen.
[#said] Sagde: "Vi ses om lidt." Det er længe siden.
[#said] Sagde: "To minutter." Sagde ikke hvornår.
[#said] Sagde: "Jeg kender en smutvej."
[#said] Sagde: "I skal ikke vente på mig." Vi venter.
[#said] Skrev "på vej". Det passede jo også.
[#said] Sidste ord: "Jeg kan se huset herfra."
[#said] Sidste ord: "Det er lige om hjørnet."
[!door #said] Er "lige på trapperne". Hvilke trapper?
[#said] Kan godt selv finde hjem. Siges det.
[#key] Har nøglen. Nøglen er ikke problemet.
[] Er ikke væk. Bare et andet sted.
[] Ved det ikke selv endnu.
[] Mener selv, at det er huset, der er væk.
[] Kommer, når man kalder. Og går forbi.
[] Meget social. Også over for skraldespande.
[] Maden stod klar klokken syv.
[] Tager ikke telefonen. Vi har den her.
[] Gik hjemmefra i pæn stil.
[] Skulle bare have lidt luft. Fik rigeligt.
[] Var her for lidt siden.
[!shoes #shoe] Har én sko på. Vi har den anden.
[!shoes #shoe] Kendetegn: en sko, en sok, godt humør.
[shoes #shoe] Har for en gangs skyld begge sko på.
[door #doors] Gik lige hjem. Og lige forbi.
[door !doors2 #doors] Var hjemme et øjeblik. Et meget lille et.
[doors2 !doors3 #doors] Har været hjemme to gange i aften.
[doors3 #doors] Har været hjemme {doors} gange i aften.
[near #doors] Var {cm} cm fra døren. Vi så det godt.
[gag:spoon #key] Tog en ske med. Nøglen ligger her.
[gag:doormat] Har taget dørmåtten med.
[gag:withThePost] Kom med posten. Gik med posten.
[gag:straightThrough #doors] Ind ad fordøren, ud ad bagdøren.
[gag:goodEvening] Hilste pænt på os. Og gik videre.
[gag:lace] Bandt os til en lygtepæl. Venligt ment.
[gag:birdBox] Prøvede at låse sig ind i en fuglekasse.
[gag:highDoor] Ringede på to gange. Og var væk.
[gag:houseHasIt #hic] Gav os hikke og gik.
[gag:turnsRound] Vi vendte os kun om et øjeblik.
[gag:overRoof #doors] Gik over taget. Vi har en dør.
[gag:otherSide] Stod bag træet. Det gjorde vi også.
[soon #time] Gik for {t} sekunder siden.
[long #time] Har været væk i {t} sekunder. Lange nogen.
[far] Tog den lange vej hjem. Er i gang endnu.
[far] Går lange ture. Det vidste vi ikke.
[big #hic] Braget i aften var et hik.
[hic20 #hic] {hic} hik indtil videre. Vi fører regnskab.
[water #hic] Har fået et glas vand. Det gik ikke over.
[boo #hic] Var rask i fire sekunder.
[saved !by:washing] Havde madpakke med. Landede på den.
[night2 #time] Gik i går. Bare to minutter.
`,
  middle: `
[by:bin] Set {n} m forbi hoveddøren, / i dyb samtale med en skraldespand.
[by:bin] Er faldet til ved en skraldespand / {n} m herfra.
[by:bin] Mødte en skraldespand {n} m henne. / De er blevet tætte.
[by:bin] Der stod én skraldespand på hele vejen. / Den blev fundet efter {n} m.
[by:bin] Kom {n} m. Så stod der en skraldespand. / Den havde stået der hele dagen.
[by:lamp] En lygtepæl bøjede sig ned for at hjælpe. / Det hjalp ikke.
[by:lamp] Så lyset efter {n} m. / Det sad på en lygtepæl.
[by:lamp] Set {n} m herfra, lige under en lygte. / Så det var ikke mørkets skyld.
[by:lamp] Blev holdt tilbage af en lygtepæl. / Den var også bekymret.
[by:washing] Hænger til tørre {n} m herfra. / Det er ikke vores snor.
[by:washing] Gik ind i naboens vasketøj. / Er ikke kommet ud på den anden side.
[by:washing] Fandt et par bukser {n} m herfra. / De passer. Mere ved vi ikke.
[by:bikes] Rørte ved én cykel. / Der stod seks.
[by:bikes] Parkeret {n} m forbi hoveddøren, / mellem seks cykler. Ikke låst.
[by:bikes] Væltede én cykel {n} m herfra. / De andre fem ville ikke stå alene.
[by:hammock] Set hos Preben, {n} m herfra. / Preben sov. Det gør han ikke mere.
[by:hammock] Har vækket en mand, der hedder Preben. / De hygger sig allerede.
[by:hammock] Nogen har vækket Preben. / Vi nævner ingen navne. Se ovenfor.
[by:undrawn] Er på vej ud af billedet. / Hatten vil helst blive.
[by:undrawn] Der var et hul i fortovet efter {n} m. / Det er optaget nu.
[by:undrawn] Fortovet holdt op efter {n} m. / Det gjorde en af os ikke.
[by:cone] Hatten mødte noget familie efter {n} m. / Den slags trækker ud.
[by:cone] Er til familiefest {n} m herfra. / Det er ikke vores familie. Det er kegler.
[by:cone cones #hic] Gav en kegle hikke. / Den gav igen.
[by:barrier] Vejen er spærret efter {n} m. / Det er nu blevet undersøgt.
[by:barrier] Ville bare lige se på vejarbejdet. / Er nu en del af det.
[by:barrier] Gik ind i et vejarbejde {n} m herfra. / Vejarbejdet var der først.
[by:crossout] Gik ind i en fejl efter {n} m. / Det var ikke en af vores.
[by:crossout] Set {n} m herfra med en hest. / Nogen har streget hesten over.
[by:ducks] Går bagerst i en række ænder. / Men ikke i takt.
[by:ducks] Holdt tilbage for nogle ænder {n} m henne. / De er ikke færdige endnu.
[by:ducks] Satte sig {n} m forbi hoveddøren. / Ænderne går udenom.
[pic:belly belly] Kom over noget højt. På maven. / Siger, at det var meningen.
[belly] Tog det sidste høje med knapperne først. / Vi mangler to knapper.
[pic:waltz waltz] Sidst set i vals med en motionist. / Motionisten ville egentlig bare forbi.
[waltz] Fik en enkelt vals på fortovet. / Der var ingen musik.
[look] Gik lige hen over et hul. / Vi har ikke sagt noget.
[duckling] Sprang over en hel andefamilie. / Ingen af dem var blevet spurgt.
[ear] Hikkede en lygtepæl lige ind i øret. / Den siger, det er fint. Den råber det.
[by:jogger] Mødte en motionist {n} m herfra. / Kun den ene var der frivilligt.
[by:jogger] Nogen sagde godmorgen. / Det var der ikke stemning for.
[by:jogger] Har været i kontakt med motion. / Det gik hurtigt over.
[by:sprinkler] Gled, hvor græsset blev vandet. / Græsset er af plastik.
[by:sprinkler] Sidst set {n} m hjemmefra, nyvandet. / Er ikke vokset.
[by:cat] Faldt over en kat {n} m hjemmefra. / Katten sov videre.
[by:cat] Sidst set ved siden af en kat. / Katten siger, at de aldrig har mødt hinanden.
[word] Gik ind i et ord {n} m herfra. / Det var endda stavet rigtigt.
[pic:bed] Har en udmærket seng derhjemme. / Det her er Prebens.
[pic:bed] Set i en hængekøje. / Der lå en i forvejen.
[pic:hats] Gik hjemmefra med én hat. / Er set med {hats}.
[pic:hats] De andre hatte er ikke vores. / Vi har kun én knage.
[pic:hats] Er begyndt at samle på hatte. / Sådan var det ikke i morges.
[pic:horse] Sidst set til hest. Baglæns. / Vi har ikke nogen hest.
[pic:door] Her er der {now} cm til døren. / Vi stod klar med lyset tændt.
[pic:door] Tættere på kom det ikke. / Vi havde lige sat kaffe over.
[pic:door] Her kan man se døren. / Resten er {n} m, vi helst ikke taler om.
[pic:door] Nøglen var {now} cm fra låsen. / Så kom hikket.
[pic:lids] Er på vej hjem med skraldespand. / {lids} indtil nu, uden at røre fortovet.
[pic:lids] Fortovet var ledigt. / Nogen valgte skraldespandene.
[pic:big #hic] Det her er et hik. / Det kunne høres {n} m væk.
[pic:big] Stod på fortovet for et sekund siden. / Gør det igen om et sekund.
[pic:big] Let at finde. / Lyt. Og kig så op.
[pic:ducks] Ænderne kiggede op. / De har set meget. Ikke det her.
[pic:ducks] Nogle ænder skulle over vejen. / Nogen skulle over ænderne.
[pic:friend] Preben gik med for en sikkerheds skyld. / Preben sover. Det går bedst for Preben.
[pic:friend] Ham med skægget er Preben. / Han sover. Han kan godt finde vej.
[pic:hand] Nogen tegnede en dør for at hjælpe. / Det var tæt på at være en god idé.
[pic:moon] Sidst set foran månen. / Den var kommet ned for at kigge.
[left pic:fall] Satte sig {left} m før døren. / Vi kunne se hinanden.
[doors3 #doors] Kommer forbi hvert halve minut. / Vi er holdt op med at vinke.
[near !pic:door #doors] Var {cm} cm fra døren. / Er nu {n} m fra døren.
[door !pic:door #doors] Gik {n} m forbi det rigtige hus. / Det var det med lys i.
[startle !by:lamp] Har givet en lygtepæl et chok undervejs. / Den venter på en undskyldning.
[bikes !by:bikes] Der væltede seks cykler undervejs. / Vi siger ikke noget.
[record] {n} m. Længere væk end nogensinde. / Vi ved ikke, om man må klappe.
[slip #hic] Prøvede at holde et hik inde. / Naboerne hørte, hvordan det gik.
[kind:trip pic:fall] Set {n} m herfra. Sovende. / Gå stille forbi.
[!pic:door] Huset ligger {n} m tilbage. / Vi har prøvet at råbe.
[!pic:door] Skulle af ved nummer 7. / Er {n} m inde i de andre numre.
[!pic:door] Hver gang vi kigger, er der længere hjem. / Lige nu er der {n} m.
`,
  found: `
[sent:milk !gave:milk =sent:milk] behold endelig. Kom med mælken.
[empty sent:milk =sent:milk] tag mælk med. Du er jo ude alligevel.
[empty sent:milk =sent:milk] kig under hatten efter mælk.
[empty sent:milk] spørg til mælken.
[empty] nævn ikke indkøbene.
[has:milk] mælken skal på køl.
[has:milk] mælken først. Så resten.
[has:bread] behold endelig. Kom med brødet.
[has:pate] leverpostejen skal på køl.
[has:pencil] pas på den røde blyant.
[has:bulb] forsigtig. Der er en pære med.
[has:postcard] adressen står på postkortet.
[gave:milk =gave:milk] ingen hast. Vi har mælken.
[gave =gave] ingen hast. Vi har fået varerne.
[!pic:door] vend om og giv et lille skub.
[] drejes en halv omgang. Ikke en hel.
[] peg på nummer 7.
[] opbevares stående.
[] sig hej fra os.
[] vi er ikke sure.
[] bliv der. Vi hopper derhen.
[] det er huset med lys i.
[] til venstre, og så stop. Så stop.
[] en holder døren. En skubber.
[] må ikke fodres. Der er aftensmad.
[] må ikke rystes.
[] leveres ved døren. Ikke over den.
[] spørg ikke. Det har vi gjort.
[] der er rester på komfuret.
[!boo #hic] sig bøh.
[!boo #hic] sig ikke bøh. Vi har prøvet.
[#hic] hold vejret. Begge to.
[!shoes #shoe] vi har den anden sko.
[=gag:doormat] vi vil gerne have måtten igen.
[=gag:spoon] tag skeen med.
[=gag:withThePost] kan sendes med posten.
[=gag:highDoor] ring på én gang. Og bliv stående.
[=gag:birdBox] fuglene vil gerne tale om det.
[=gag:overRoof] brug døren denne gang.
[=gag:lace] tag en saks med.
[=door] stop ved døren. Ikke efter.
[=near] der manglede kun {cm} cm.
[=pic:door] lidt længere. Og så stop.
[=by:bin] skraldespanden bliver, hvor den er.
[=by:bin] det er den uden hjul.
[=by:lamp] vær sød ved lygtepælen.
[=by:washing] bukserne er ikke vores.
[=by:bikes] ring med klokken.
[=by:hammock] lad nu Preben sove.
[=pic:bed] Preben må ikke vækkes.
[=by:undrawn] tag et reb med.
[=by:undrawn] træk til. Hatten går af.
[=by:cone] vores er den med ben.
[=by:barrier] grav forsigtigt.
[=by:crossout] hesten er ikke vores.
[=pic:horse] vi vil gerne hilse på hesten.
[=by:ducks] tæl ænderne først.
[=belly] denne side op.
[=waltz] næste dans er vores.
[=look] nævn ikke hullet.
[=duckling] ænderne har et par spørgsmål.
[=ear] sig undskyld. I det andet øre.
[=by:jogger] gå. Bare gå.
[=by:sprinkler] vent, til vandet stopper.
[=by:cat] giv ikke katten mad.
[=word] læs det højt.
[=pic:hats] én hat er nok.
[=pic:lids] lad være med at klappe.
[=pic:big] stil dig nedenunder.
[=pic:friend] tag begge to med. Stille.
[=startle] sig undskyld til lygtepælen.
[=water #hic] ikke mere vand, tak.
[left =left] der skal bare et lille skub til.
[night2 #time] det er i morgen nu. Sig det pænt.
[place:5] der er morgenmad.
`,
  whole: `
[tonight:moon] Der er ét vidne. Det er månen. / Den kom ned for at se bedre. / Nu har den også fået hikke. / månen skal op igen.
[tonight:moon] Månen lovede at holde øje. / Den holdt øje med det hele. / Den grinede så meget, at den fik hikke. / kig op og sig tak.
[tonight:other door] Der var to af sted i aften. / Den ene gik på hovedet. Den kom hjem. / Vores er gået {n} m for langt. / denne side op.
[tonight:other door] Nummer 8 ledte også efter en. / Deres gik på hovedet. Den er hjemme. / Vores er gået {n} m for langt. / denne side op.
[tonight:other !door] Der er to af sted i aften. / Den ene går på hovedet. / Vi er næsten sikre på, at det ikke er vores. / denne side op.
[tonight:snow] Der var spor i sneen. / En sko, en sok, i {n} m. / Og så et helt menneske. / bankes fri for sne. Tages ind.
[tonight:snow door] Vi fulgte sporene i sneen. / De går lige hen til vores dør. / Så går de hen over os. / tørres, før det tages ind.
[tonight:turned] Gik den anden vej i aften. / Der bor vi heller ikke. / Det er undersøgt i {n} m. / nej, den anden anden vej.
[tonight:turned] Vendte om. Endelig. / Det var bare det forkerte sted at vende. / {n} m for langt, den modsatte vej. / vend om igen. Kun én gang.
[tonight:swapped] Er hjemme, for en gangs skyld. / Det er huset, der er ude. / Set {n} m herfra på én sko. / huset. Der står 7 på.
[tonight:swapped] Satte kaffe over og stillede sig i døren. / Huset kom aldrig hjem. / Det er set {n} m herfra. Hoppende. / det er rødt og bekymrer sig.
[tonight:none] Havde ikke hikke. Gik lige hjem. / Det var bare ikke hjem. / Preben siger, det var hyggeligt. / det er inde ved siden af.
[tonight:none] Ingen hikke i aften. Vi var så glade. / Nøglen passede. Døren gik op. / Det var Prebens dør. / en dør længere henne, tak.
[tonight:dark] Strømmen er gået. / Vi hørte et hik. Så et bump. / Så "undskyld". / føl efter hatten.
[tonight:dark] Det her er skrevet i mørke. / Vi håber, det vender rigtigt. / Sidst hørt {n} m herfra. / sig noget. Så siger vi også noget.
[tonight:dark empty sent:milk] Alt er slukket. Ingen kan se noget. / Det plejer ikke at gøre en forskel. / Efter lyden at dømme {n} m herfra. / tag et lys med. Og mælk.
[tonight:bed] Tegneren er gået i seng. / Så langt nåede billedet. / Resten af vejen er {n} m. / tegn selv en streg hjem.
[tonight:bed] Her skulle have været et billede. / Så gik tegneren i seng. / Det ville vi også, hvis alle var hjemme. / godnat.
[tonight:glasses] Fandt et par briller og tog dem på. / Nu er der to af alting. / De er begge to gået {n} m for langt. / vi skal kun bruge den ene.
[tonight:glasses] Nogen har tabt et par briller. / Nogen har fundet dem. / Nu er nogen gået {n} m for langt. / brillerne er ikke vores.
[tonight:tidy] Nogen har ryddet op. / Alting er på plads. / Undtagen én ting. Den er {n} m væk. / sættes på plads.
[tonight:tidy] Der er ryddet op i hele gaden. / Nu ved vi, hvor alting er. / Næsten alting. / anden hylde til venstre.
[tonight:hush woken] Læs det her stille. / De var lige faldet i søvn. / {woken} af dem er oppe igen. / tys.
[tonight:hush !woken] Læs det her stille. / De er lige faldet i søvn. / Den ene på et fortov, {n} m herfra. / tys.
[tonight:hush woken] Det her er et opslag, der hvisker. / Det gjorde hikket ikke. / Der er lys i {woken} vinduer nu. / gå på tæer.
[tonight:birthday] Hatten holdt fødselsdag. / Kun for den nærmeste familie. / Nu er der {hats} hatte og ingen, der går hjem. / gem et stykke kage.
[tonight:birthday hats3] Var til fødselsdag hos en hat. / Gik derfra med {hats} hatte. / Ingen har spurgt efter dem. / du må godt beholde en.
[tonight:ducks] Ænderne flytter. / Nogen tilbød at bære. / Ænderne er fremme. For {n} m siden. / kig mellem ænderne.
[tonight:ducks] Ænderne flytter. Alle sammen. / Nogen holdt døren for dem. / De siger, det var {n} m for venligt. / ænderne siger tak.
[tonight:morning] Det er allerede morgen. / Vi holdt maden varm. Nu er det morgenmad. / Set {n} m fra bordet. / to æg. Spørg selv hvordan.
[tonight:morning !shoes] Godmorgen. / Gik ud i går aftes. Går stadig. / {n} m herfra i sokken fra i går. / godmorgen.
[tonight:laundry] Storvask. Alt er hængt ud. / Også en af os. {n} m ude. / Der kom kun én sok igen. / hænges til tørre.
[tonight:laundry] Vi har vasket alt, hvad vi kunne finde. / Vi kunne ikke finde alle. / Prøv snoren, {n} m herfra. / 40 grader. Må ikke centrifugeres.
[tonight:glasswater water] Alle har stillet et glas vand ud. / Det var pænt af dem. / Nu er hikket {n} m væk og højere. / tak. Ikke mere vand.
[tonight:glasswater water] Hele vejen har prøvet med vand. / Så prøvede den med mere vand. / Hikket er {n} m væk og har det fint. / prøv med et chok.
[tonight:digging] De graver vejen op. / De ved ikke hvorfor. / En af os gik ud for at spørge. {n} m. / kig ned først.
[tonight:digging by:undrawn] Vejen er fuld af huller i aften. / Vi har kigget i de fleste. / Et af dem hikkede. / tag en stige med.
[tonight:hurry] Kan ikke skrive ret meget. / Ud. Forbi. {n} m. / Vi skal løbe, vi har kun én sk / ri
[tonight:hurry] Huset har travlt i aften. / Det her opslag tog fire sekunder. / Turen tog {t} sekunder. / gerne hurtigt.
[tonight:bins] Skraldet blev sat ud for tidligt. / En af os kom ikke ind igen. / {n} m skraldespande. Vi har set i de fleste. / det er den med hatten.
[tonight:bins] Skraldet hentes i morgen. / Nogen gik ud for at være sikker. / Er nu {n} m mere end sikker. / må ikke afhentes.
[tonight:family] Preben har familien på besøg. / De har talt efter. Der er en for meget. / {n} m herfra, og sover trygt. / Preben siger, det går nok.
[tonight:family] Hele Prebens familie er her i aften. / De ligger og sover på vejen. / Den ene er ikke en Preben. / væk den med keglen.
[pic:horse] Red væk på en hest. Baglæns. / Hesten var streget over. / De så glade ud begge to. / behold hesten.
[pic:horse] Har fundet en anden vej hjem: en hest. / Den var streget over, så den var ledig. / Sidst set med ryggen til. / lad hesten bestemme.
[pic:friend] Preben gik med for en sikkerheds skyld. / Preben sov hele vejen. / Preben er hjemme. / prøv med lukkede øjne.
[pic:friend] Preben går i søvne. / Der gik en lysvågen med. / Kun den ene fandt døren. / spørg Preben om vej.
[pic:hand] Nogen tegnede en dør for at hjælpe. / Det var en rigtig god dør. / Den førte {n} m for langt. / brug den anden dør.
[pic:hand] Vi stod klar med en dør. / Så tegnede tegneren en lidt tættere på. / Det kan man ikke sige noget til. / ikke den dør.
[night2 !evening] Gik ud i går aftes. / Vi har hængt et nyt opslag op. / Det er kun tallet, der er nyt: {n} m. / det er i morgen nu. Sig det pænt.
[night2 !evening] Det er anden nat. / Vi har slukket og tændt lyset igen. / Det kan man ikke se på {n} m. / begynd at gå. Vi går jer i møde.
`,
  notes: `
[] pæn hat
[] set. Vi hilste
[] det er min mur
[] hænger den her endnu?
[] godt billede
[] ikke mig /spanden
[!shoes #shoe] hvad med skoen?
[] hvilken vej?
[] prøvet døren?
[] det hik kender vi
[] hilsen Preben
[by:lamp] undskyld /lygten
[by:ducks] rap
[by:bikes] hvis cykel er det?
[] held og lykke
[door] også forbi mig
[doors2] igen?
[] øv
`,
};
