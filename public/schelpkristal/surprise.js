// "Verras me!" in het kleedhokje: een willekeurige outfit, en in het notitievak een pijl
// terug naar wat je aanhad. Kies je daarna zelf iets, dan leegt dressing.js het vak.
import { randomOutfit } from './data.js';
import { pictureNote } from './pictures.js';
import { goButton } from './unlock.js';

// api = { game, save() }; render() tekent het kleedhokje opnieuw
export function surprise(api, noteEl, render) {
  const before = api.game.outfit;
  const wear = (outfit) => {
    api.game.outfit = outfit;
    api.save();
    render();
  };
  wear(randomOutfit(api.game.owned, before.hood));
  pictureNote(noteEl, [goButton('terug', 'Terug naar wat je aanhad', () => {
    noteEl.replaceChildren();
    wear(before);
  })]);
}
