  /* ===== PREMIX ===== */
  const pmxCards = () => {
    const P = D.pmx,
      kg = P.kg || 1,
      R = P.rows.map((r) => {
        const need = r[2] * (1 + (r[5] ? (P.over || 0) / 100 : 0)),
          iu = r[1] === 'IU',
          per = iu ? (need * 1000) / r[3] : ((need * 1000) / 1000 / r[3]) * 1000;
        return { r, g: per };
      }),
      used = sum(R.map((x) => x.g)) / 1000,
      fill = kg - used,
      cost = sum(R.map((x) => (x.g / 1000) * x.r[4]));
    return `<p class="m" style="margin:-6px auto 12px">Turns a vitamin and mineral target into a weighing list. Targets are starting values for layers.</p><div class="two w">${card(
      'Targets per kg of feed',
      `<div class="fr">${fld('Premix used, kg per tonne of feed', 'pmx.kg')}${fld('Extra for vitamin loss, %', 'pmx.over')}</div>` +
        tbl(
          ['Nutrient', 'Target per kg', 'Unit', 'Source strength', '₹/kg', 'Grams per tonne of feed'],
          R.map((x, i) => [
            x.r[0],
            inp('pmx.rows.' + i + '.2', { c: 'nm', al: x.r[0] + ' target' }),
            x.r[1],
            inp('pmx.rows.' + i + '.3', { c: 'nm', al: x.r[0] + ' strength' }) +
              `<small>${x.r[1] === 'IU' ? 'IU per g' : 'g per kg'}</small>`,
            inp('pmx.rows.' + i + '.4', { c: 'nm', al: x.r[0] + ' price' }),
            fx(x.g, 2),
          ]),
        ),
    )}
 ${card('Weighing list, 100 kg of premix', (fill < 0 ? `<div class="note bad">The ingredients weigh ${fx(used, 2)} kg, more than the ${fx(kg, 2)} kg premix. Raise the premix rate or use stronger sources.</div>` : '') + tbl(['Source', 'Kg'], [...R.filter((x) => x.g > 0).map((x) => [x.r[0], fx((x.g / 1000 / kg) * 100, 3)]), ['Carrier', fx(Math.max(0, (fill / kg) * 100), 3)]]) + stats([stat('Active cost', rs(cost), 'per tonne of feed')]) + `<div class="act">${btn('Use this premix in the feed', 'pmxUse', 'p')}${btn('Download PDF', 'pmxPrint')}</div>` + '<p class="m">Source strengths and prices are typical trade figures. Check each against the bag. Selenium is toxic a little above the need, so weigh it as a pre-diluted mix.</p>')}</div>`;
  };
  A.pmxPrint = () => {
    const P = D.pmx,
      kg = P.kg || 1;
    printDoc(
      'Premix weighing list',
      `<p>For ${fk(kg)} kg per tonne of feed.</p><table><thead><tr><th>Source</th><th>Target per kg feed</th><th>Kg in 100 kg premix</th></tr></thead><tbody>${P.rows.map((r) => `<tr><td>${r[0]}</td><td>${fk(r[2])} ${r[1]}</td><td>${fx(((r[2] * (1 + (r[5] ? (P.over || 0) / 100 : 0)) * 1000) / r[3] / 1000 / kg) * 100, 3)}</td></tr>`).join('')}</tbody></table>`,
    );
  };

