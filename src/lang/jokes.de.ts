/* The jokes after the wishes. They must never sound like another clue: no names, no objects from the
   plan, and they have to fit every version of the wish (each object, side, number and colleague).
   Everyone has two of their own per kind of wish, Kevin has three. See jokeOf in index.ts. */
const jokes = {
  /* Third joke of everyone except Kevin */
  any: {
    window: [
      'Ich züchte Tomaten.',
      'Ich will sehen, wer zu spät kommt.',
      'Sonst weiß ich nie, ob Feierabend ist.',
    ],
    noWindow: [
      'Die Taube und ich haben Streit.',
      'Ich bin Lichtschutzfaktor 50.',
      'Da sieht man, dass ich Solitär spiele.',
    ],
    corner: ['Da kommt niemand von hinten.', 'Ich telefoniere laut.', 'Mein Stuhl quietscht.'],
    noCorner: [
      'Da stand ich in der Schule genug.',
      'Dort wird nie gesaugt.',
      'Da vergisst man mich wieder.',
    ],
    wall: [
      'Mein Kalender braucht einen Nagel.',
      'Ich lehne mich gern an.',
      'Mein Wandtattoo ist schon bestellt.',
    ],
    object: ['Fragt nicht.', 'Wir verstehen uns.', 'Das spart mir 400 Schritte am Tag.'],
    noObject: [
      'Es ist etwas vorgefallen.',
      'Das hat mein Arzt gesagt.',
      'Nicht nach letztem Dienstag.',
    ],
    count: [
      'Das habe ich ausgerechnet.',
      'Steht so in meinem Vertrag.',
      'Alles andere stört meine Aura.',
    ],
    next: ['Da gibt es immer Kekse.', 'Wir teilen uns ein Ladekabel.', 'Einer muss ja aufpassen.'],
    notNext: [
      'Das Summen. Dieses Summen.',
      'Mein Joghurt weiß, warum.',
      'Wir waren mal zusammen im Escape Room.',
    ],
    row: ['Wir machen Gymnastik im Takt.', 'Für die Laola um 17 Uhr.', 'Wir rollen uns Post zu.'],
    notRow: [
      'Der Fisch in der Mikrowelle. Mehr sage ich nicht.',
      'Das Parfüm zieht seitlich.',
      'Ich schulde da noch fünf Euro.',
    ],
    column: ['Wegen der Papierflieger.', 'Wir verständigen uns per Spiegel.', 'Feng Shui.'],
    leftOf: [
      'Das ist meine Schokoladenseite.',
      'Alphabetisch, von hinten.',
      'Es geht ums Prinzip.',
    ],
    rightOf: ['Ich höre links schlecht.', 'So war das schon 1998.', 'Es geht ums Prinzip.'],
    closer: ['Ich bin schließlich länger hier.', 'Wir haben gewettet.', 'Vitamin D.'],
    between: [
      'Ich bin der Puffer.',
      'So bekomme ich allen Tratsch.',
      'Sonst reden die nie miteinander.',
    ],
    back: [
      'Da sieht mich keiner gähnen.',
      'Im Bus saß ich auch immer hinten.',
      'Von dort überblicke ich die Lage.',
    ],
    apart: [
      'Der Sicherheitsabstand hat sich bewährt.',
      'Ich kann das Kauen hören.',
      'Wir hatten mal eine Fahrgemeinschaft.',
    ],
    diagonal: [
      'Wie der Läufer beim Schach.',
      'Geradeaus wäre mir zu direkt.',
      'Ich mag es ein bisschen schief.',
    ],
  },
  /* Whenever someone else makes a wish about Kevin */
  aboutKevin: {
    next: [
      'Irgendwer muss ja ans Telefon gehen, wenn es bei ihm klingelt.',
      'Er hat Gummibärchen in der Schublade.',
      'Ich habe beim Streichholzziehen verloren.',
    ],
    notNext: [
      'Er summt. Seit März. Dasselbe Lied.',
      'Er hat meinen Joghurt gegessen und ihm vier Sterne gegeben.',
      'Er weiß genau, was er getan hat.',
    ],
    row: [
      'So sehe ich früh genug, was kommt.',
      'Er ruft immer so schön „Mahlzeit!“.',
      'Jemand muss die Papierkugeln zurückwerfen.',
    ],
    notRow: [
      'Er übt auf dem Bürostuhl Pirouetten.',
      'Er wärmt Fisch auf. Morgens.',
      'Seine Turnschuhe trocknen immer irgendwo.',
    ],
    column: [
      'So trifft mich höchstens ein Papierflieger.',
      'Er braucht klare Linien.',
      'Dann kann ich „Kevin!“ rufen, ohne den Kopf zu drehen.',
    ],
    leftOf: [
      'Er schwingt seine Tasse immer nach rechts.',
      'Er niest nach rechts. Ich habe Buch geführt.',
      'Er verwechselt die Seiten, das hilft uns beiden.',
    ],
    rightOf: [
      'Er kippelt nach links.',
      'Links von ihm liegt immer sein halbes Brötchen.',
      'Er grüßt mit links und trifft dabei Leute.',
    ],
    closer: [
      'Er hat mal ausprobiert, ob es ganz aufgeht.',
      'Sonst füttert er wieder die Taube.',
      'Einer muss lüften, wenn er gegessen hat.',
    ],
    between: [
      'Allein lassen kann man die mit Kevin nicht.',
      'Ich fange ab, was Kevin wirft.',
      'Kevin braucht Aufsicht, und ich brauche Unterhaltung.',
    ],
    apart: [
      'Ich habe gemessen, wie weit sein Summen trägt.',
      'Er wirft nicht weit, aber in alle Richtungen.',
      'Sein Radius ist größer, als man denkt.',
    ],
    diagonal: [
      'So trifft er mich nur über Bande.',
      'Dann habe ich ihn im Augenwinkel. Das reicht.',
      'Er lernt gerade Schach und braucht ein Vorbild.',
    ],
  },
  own: {
    kevin: {
      window: [
        'Die Taube heißt jetzt Sabine.',
        'Ich will sehen, ob mein Roller noch da ist.',
        'Mein Toast bräunt da von allein.',
      ],
      noWindow: [
        'Ich winke sonst den ganzen Tag Leuten.',
        'Ich habe da letztes Mal was runtergeworfen.',
        'Die Taube weiß, wo ich wohne.',
      ],
      corner: [
        'Da findet mich niemand, wenn es Aufgaben gibt.',
        'Ich will ein Fort bauen.',
        'Perfekt für den Mittagsschlaf. Äh, die Mittagspause.',
      ],
      noCorner: [
        'Da hat man mich im letzten Praktikum vergessen.',
        'Mein Stuhl braucht Platz zum Drehen.',
        'Ich stoße mich da immer. An beiden Wänden.',
      ],
      wall: [
        'Ich habe ein Poster. Es ist sehr groß.',
        'Dann kann ich nur zu einer Seite umkippen.',
        'Der Tennisball kommt da so schön zurück.',
      ],
      object: [
        'Ich habe da einen Trick entdeckt.',
        'Das war mein erster Freund hier.',
        'Ich weiß jetzt fast, wie das funktioniert.',
      ],
      noObject: [
        'Ich darf da nicht mehr hin. Schriftlich.',
        'Das war schon kaputt.',
        'Ich habe nur einmal dagegengelehnt.',
      ],
      count: [
        'So viele Namen kann ich mir merken.',
        'So viele Gummibärchen kann ich gerecht teilen.',
        'Das ist meine Glückszahl. Diese Woche.',
      ],
      next: [
        'Da kann ich so gut abgucken.',
        'Wir sind beste Freunde. Das wird eine Überraschung.',
        'Ich habe noch 73 Fragen.',
      ],
      notNext: [
        'Ich soll da erst mal Gras drüber wachsen lassen.',
        'Es ging um einen Joghurt.',
        'Da muss ich immer so tun, als ob ich arbeite.',
      ],
      row: [
        'Für das Bürostuhlrennen.',
        'Ich singe die zweite Stimme.',
        'Ich habe schon ein Dosentelefon gebastelt.',
      ],
      notRow: [
        'Mein Summen kommt da nicht gut an.',
        'Ich habe das Dosentelefon überreizt.',
        'Es war nur ein kleiner Fisch. Und nur kurz in der Mikrowelle.',
      ],
      column: [
        'Meine Papierflieger können nur geradeaus.',
        'Ich will die Frisur nachmachen.',
        'Dann treffe ich auch mal den Papierkorb.',
      ],
      leftOf: [
        'Links ist da, wo der Daumen rechts ist. Oder?',
        'Mein Stuhl rollt von allein dorthin.',
        'Ich habe eine Münze geworfen.',
      ],
      rightOf: [
        'Rechts habe ich mir gemerkt.',
        'Man soll doch rechts gehen.',
        'Meine Schublade klemmt sonst. Glaube ich.',
      ],
      closer: [
        'Ich bin im Wachstum.',
        'Mein Avocadokern braucht das.',
        'Ich habe Schnick, Schnack, Schnuck gewonnen.',
      ],
      between: [
        'Dann habe ich zwei, die ich fragen kann.',
        'So bekomme ich von beiden Seiten Kekse.',
        'Ich bin der Belag.',
      ],
      back: [
        'In der Schule war das auch mein Stammplatz.',
        'Da fällt das Kippeln nicht so auf.',
        'Von da fliegt der Papierflieger am weitesten.',
      ],
      apart: [
        'Das war der Kompromiss nach der Sache mit dem Kleber.',
        'Ich soll Abstand halten. Es gibt eine Skizze.',
        'Bis dahin reicht mein Niesen nicht. Getestet.',
      ],
      diagonal: [
        'Schach kann ich nicht, aber schräg kann ich.',
        'Zettel schnipse ich am besten über Eck.',
        'Dann sieht man mich nur halb.',
      ],
    },
    gisela: {
      window: ['Blasse Quittungen liest man nur bei Tageslicht.', 'Tageslicht ist steuerfrei.'],
      noWindow: [
        'Durchzug und Belege vertragen sich nicht.',
        'Thermopapier verblasst, und ich auch.',
      ],
      corner: [
        'Zwei Wände, ein Aktenschrank, null Fragen.',
        'Von dort habe ich alle Spesen im Blick.',
      ],
      noCorner: ['In Ecken verschwinden Cent-Beträge.', 'Ich lasse mich nicht abheften.'],
      wall: ['37 Ordner stützen sich nicht von allein.', 'Dort hängt mein Kontenplan. Seit 1991.'],
      object: [
        'Das steht bei mir in der Inventarliste.',
        'Ich will wissen, wer das alles benutzt.',
      ],
      noObject: ['Das ist noch nicht abgeschrieben.', 'Da fehlt bis heute ein Beleg.'],
      count: ['Ich habe zweimal nachgezählt.', 'Sonst geht die Rechnung nicht auf.'],
      next: ['Dort werden Belege noch sortiert abgegeben.', 'Wir spitzen gemeinsam Bleistifte.'],
      notNext: ['Es geht um drei Cent. Und um Anstand.', 'Mein Tacker kam leer zurück.'],
      row: ['Ordnung fängt in der Zeile an.', 'Der Belegordner wandert so am schnellsten.'],
      notRow: [
        'Reisekosten auf einer Serviette. Einer Serviette!',
        'Wir buchen das unter „getrennte Posten“.',
      ],
      column: ['Spalten sind mein Zuhause.', 'Eine saubere Spalte beruhigt mich.'],
      leftOf: ['Soll steht links.', 'Ich möchte die erste Spalte sein.'],
      rightOf: ['Haben steht rechts.', 'Rechts steht die Summe. Immer.'],
      closer: [
        'Dienstalter. Ich habe die Unterlagen dabei.',
        'Meine Brille braucht das Licht dringender.',
      ],
      between: ['Ich bin der Übertrag.', 'Dann stimmt die Bilanz auf beiden Seiten.'],
      back: ['Abgerechnet wird zum Schluss.', 'Die letzte Zeile prüfe ich selbst.'],
      apart: [
        'Abstand ist die günstigste Versicherung.',
        'Da wurde mit Filzstift ins Kassenbuch geschrieben.',
      ],
      diagonal: [
        'Leere Felder streicht man bei uns auch schräg durch.',
        'Querprüfung. Daher der Name.',
      ],
    },
    yusuf: {
      window: [
        'Falls die Cloud ausfällt, sehe ich sie zuerst.',
        'Mein Bildschirmschoner ist kaputt.',
      ],
      noWindow: [
        'Tageslicht ist mit mir nicht kompatibel.',
        'Zu viele offene Fenster machen alles langsam.',
      ],
      corner: ['Dort findet man mich nur mit Ticket.', 'Von da reicht das WLAN genau bis zu mir.'],
      noCorner: ['Dort liegt noch Kabelsalat von 2009.', 'Da staut sich meine Abluft.'],
      wall: [
        'Eine Wand habe ich mir immer gewünscht. Eine Firewall.',
        'Dort ist die gute Steckdose.',
      ],
      object: [
        'Ich habe es schon mal aus- und wieder eingeschaltet.',
        'Der Empfang ist dort besser. Fragt nicht, wieso.',
      ],
      noObject: [
        'Dafür bin ich nicht zuständig. Wirklich nicht.',
        'Es stört mein WLAN. Und meine Laune.',
      ],
      count: ['Mehr Anschlüsse sind nicht vorgesehen.', 'So steht es in der Konfiguration.'],
      next: ['Dort hat man wirklich schon neu gestartet.', 'Kurze Kabelwege.'],
      notNext: ['„Kannst du mal kurz?“ Nein.', 'Das Passwort klebt dort am Monitor.'],
      row: ['Ein Netzwerkkabel, eine Reihe, fertig.', 'Reihenschaltung.'],
      notRow: [
        'Dort wird man „die IT“ gerufen. Quer durch die Reihe.',
        'Getrennte Netze sind sichere Netze.',
      ],
      column: ['Direkte Verbindung, keine Umwege.', 'Das ist gut für die Latenz.'],
      leftOf: ['Meine Maus hat ein kurzes Kabel.', 'Links fängt jede Adresse an.'],
      rightOf: ['Die Ladebuchse sitzt links. Denkt mal nach.', 'Rechtsklick ist mein Lebensmotto.'],
      closer: [
        'Ich brauche ein Backup für die Deckenlampe.',
        'Mein Arzt empfiehlt ein Helligkeitsupdate.',
      ],
      between: ['Ich bin der Router.', 'Irgendwer muss die beiden ja verbinden.'],
      back: ['Das Backend ist mein Zuhause.', 'Da schaut mir keiner auf den Monitor.'],
      apart: ['Außerhalb der Bluetooth-Reichweite, bitte.', 'Viren springen über. Schnupfen auch.'],
      diagonal: [
        'Kabel verlege ich grundsätzlich quer.',
        'Das ist der beste Winkel für mein Funksignal.',
      ],
    },
    ingrid: {
      window: ['Ich sehe gern, wer da kommt. Und mit wem.', 'Der Paketbote winkt so nett.'],
      noWindow: [
        'Sonst denken alle, ich winke sie herein.',
        'Da ziehen die Leute draußen Grimassen.',
      ],
      corner: [
        'Von dort höre ich alles. Rein beruflich.',
        'Endlich mal nicht die Erste sein, die gefragt wird.',
      ],
      noCorner: [
        'Ich bin das Gesicht der Firma, nicht ihr Winkel.',
        'Neuigkeiten kommen dort zuletzt an.',
      ],
      wall: ['Da hängt der Schlüsselkasten gut.', 'Wände haben Ohren. Wir tauschen uns aus.'],
      object: ['Da kommt früher oder später jeder vorbei.', 'Dort erfährt man die besten Sachen.'],
      noObject: [
        'Dort werde ich ständig nach dem Weg gefragt.',
        'Da verstehe ich am Telefon kein Wort.',
      ],
      count: [
        'So viele Gespräche kann ich gleichzeitig führen.',
        'Für mehr habe ich keine Besucherausweise.',
      ],
      next: [
        'Wir sind mit den Neuigkeiten noch nicht durch.',
        'Dort wird wenigstens zurückgegrüßt.',
      ],
      notNext: ['Kein „Guten Morgen“. Drei Wochen lang.', 'Ich weiß zu viel.'],
      row: ['Flüsterpost funktioniert nur in der Reihe.', 'So stelle ich Anrufe per Zuruf durch.'],
      notRow: ['Da hört jemand mit. Das ist meine Aufgabe.', 'Wir haben verschiedene Klingeltöne.'],
      column: [
        'Wir haben Blickkontakt vereinbart.',
        'So kann ich Besuch geradeaus weiterschicken.',
      ],
      leftOf: ['Der Hörer liegt bei mir immer links.', 'So komme ich beim Begrüßen zuerst dran.'],
      rightOf: [
        'Das Mikrofon vom Headset sitzt auf der anderen Seite.',
        'Rechts ist mein Fotoprofil.',
      ],
      closer: ['Ich melde das Wetter. Jemand muss es tun.', 'Ich erkenne Besuch am Parkverhalten.'],
      between: ['Ich verbinde.', 'Bitte bleiben Sie in der Leitung, beide.'],
      back: ['Vorne saß ich lange genug.', 'Dort kommt jedes Gerücht irgendwann an.'],
      apart: [
        'Ich habe da etwas weitererzählt. Versehentlich.',
        'Das Kichern hört man durchs Telefon.',
      ],
      diagonal: ['So höre ich mit, ohne hinzusehen.', 'Ein Seitenblick sagt mehr als zehn Anrufe.'],
    },
    bjoern: {
      window: [
        'Kunden sollen sehen, wo der Erfolg sitzt.',
        'Mit Skyline im Rücken schließe ich mehr ab.',
      ],
      noWindow: [
        'Ich spiegele mich da. Das lenkt mich ab.',
        'Dort sieht man, dass mein Auto geliehen ist.',
      ],
      corner: [
        'Ein Eckbüro, nur ohne Büro. Win-win.',
        'Eine Ecke ist der erste Schritt nach oben.',
      ],
      noCorner: ['Ich dränge nur Kunden in die Ecke.', 'Ich brauche Raum für große Gesten.'],
      wall: [
        'Da hänge ich meine Urkunden auf. Beide.',
        'Zahlen gehören an die Wand. Meine jedenfalls.',
      ],
      object: [
        'Beste Lage. Das verkaufe ich euch auch gern.',
        'Dort ergeben sich Gespräche. Und Abschlüsse.',
      ],
      noObject: [
        'Das drückt den Wert meines Standorts.',
        'Da kann ich nicht selbstbewusst telefonieren.',
      ],
      count: ['Das ist mein letztes Angebot.', 'Genau meine Zielgruppe.'],
      next: ['Da ist noch Potenzial drin.', 'Wir haben das per Handschlag besiegelt.'],
      notNext: [
        'Dort lacht niemand über meine Witze.',
        'Wir hatten denselben Kunden. Einen Tag lang.',
      ],
      row: ['Erfolg steht immer in einer Reihe.', 'So klatschen wir nach jedem Abschluss ab.'],
      notRow: [
        'Zu viel Konkurrenz auf einer Linie.',
        'Mein Aftershave braucht ein eigenes Revier.',
      ],
      column: [
        'Geradlinig, wie meine Verkaufsgespräche.',
        'Ich brauche jemanden, der mir den Rücken freihält.',
      ],
      leftOf: ['Auf Fotos stehe ich immer links.', 'Die Kurve muss von mir aus nach oben gehen.'],
      rightOf: ['Rechts endet jede Erfolgskurve.', 'Mein Händedruck braucht Anlauf.'],
      closer: [
        'Ich verkaufe Visionen, dafür brauche ich Aussicht.',
        'Meine Zähne wirken im Tageslicht besser.',
      ],
      between: ['Ich vermittle. Gegen Provision.', 'Zwei Kontakte auf einen Schlag.'],
      back: ['Das Beste kommt zum Schluss.', 'So wird mein Gang zum Tisch ein Auftritt.'],
      apart: ['Mein Ego braucht eine Pufferzone.', 'Da wurde mein Preis gedrückt. Vor Kunden.'],
      diagonal: [
        'Meine Umsatzkurve verläuft genauso.',
        'Ich komme gern von der Seite ins Gespräch.',
      ],
    },
    aylin: {
      window: [
        'Unter Neonlicht ist jedes Blau gelogen.',
        'Ich brauche echtes Licht für echte Farben.',
      ],
      noWindow: [
        'Auf meinem Bildschirm spiegelt sich sonst ein Baum in Magenta.',
        'Der Himmel hat heute die falsche Farbe.',
      ],
      corner: ['Rechte Winkel beruhigen mich.', 'Dort sitze ich endlich im Raster.'],
      noCorner: ['Ich runde Ecken grundsätzlich ab.', 'Ich brauche Weißraum.'],
      wall: ['Linksbündig, rechtsbündig, Hauptsache bündig.', 'Mein Moodboard misst drei Meter.'],
      object: ['Das ergibt kompositorisch einfach Sinn.', 'Farblich passen wir zusammen.'],
      noObject: ['Die Proportionen machen mich nervös.', 'Das beißt sich mit meinem Pullover.'],
      count: ['Alles andere wirkt unausgewogen.', 'Das ergibt den besten Goldenen Schnitt.'],
      next: [
        'Dort versteht man den Unterschied zwischen Beige und Sand.',
        'Unsere Tassen harmonieren.',
      ],
      notNext: ['Comic Sans. In einer Kündigung.', '„Mach das Logo größer.“ Nie wieder.'],
      row: ['Auf einer Grundlinie sieht alles besser aus.', 'Gleiche Höhe, gleiche Laune.'],
      notRow: ['Zu wenig Zeilenabstand.', 'Diese Krawattenmuster flimmern in einer Zeile.'],
      column: ['Zweispaltig wäre mir zu unruhig.', 'Die Achse muss stimmen.'],
      leftOf: ['Blickführung geht nun mal von links nach rechts.', 'Ich bin der Einzug.'],
      rightOf: ['Rechts unten unterschreiben die Künstler.', 'Das balanciert das Bild aus.'],
      closer: ['Ich muss dringend zwei Weißtöne vergleichen.', 'Mein Farbfächer hat Vorrang.'],
      between: [
        'Ich sorge für den richtigen Abstand.',
        'Zentriert ist manchmal eben doch richtig.',
      ],
      back: [
        'Ich bin lieber Hintergrund als Vordergrund.',
        'Nur von hinten sehe ich das Gesamtbild.',
      ],
      apart: ['Das ist die Schutzzone. Wie beim Logo.', 'Neongelbe Hemden strahlen ab.'],
      diagonal: ['Diagonalen bringen Dynamik ins Bild.', '45 Grad sind ein sehr schöner Winkel.'],
    },
    dieter: {
      window: [
        'Licht umsonst. Da sage ich nicht nein.',
        'Ich sehe die Angebote vom Laden gegenüber.',
      ],
      noWindow: [
        'Die Vorhänge waren reduziert. Man sieht es.',
        'Heizkosten. Ich sage nur Heizkosten.',
      ],
      corner: ['Zwei Wände zum Preis von einer.', 'Da passt mein Klopapiervorrat hin.'],
      noCorner: ['Die Ecke war Restposten.', 'Dort lagern noch 4.000 Heftklammern.'],
      wall: ['Eine Wand spart die halbe Rückenlehne.', 'Dort stapeln sich Kartons besser.'],
      object: [
        'Das habe ich damals 30 Prozent billiger bekommen.',
        'Das war ein Schnäppchen, das genieße ich.',
      ],
      noObject: ['Ich habe damals zu viel dafür bezahlt.', 'Die Garantie ist abgelaufen.'],
      count: ['Ab dieser Menge gibt es Rabatt.', 'Genau so habe ich es bestellt.'],
      next: [
        'Wir bestellen mittags zusammen, das spart die Lieferung.',
        'Dort gibt es Kugelschreiber gratis.',
      ],
      notNext: [
        'Dort kauft man Markenbatterien. Markenbatterien!',
        'Mein Rabattheft ist seitdem verschwunden.',
      ],
      row: [
        'Mengenrabatt gibt es nur in der Reihe.',
        'Eine Tischdecke für alle, ich habe noch 20 Meter.',
      ],
      notRow: [
        'Dort wird zum vollen Preis gekauft.',
        'Das Handeln in der Kantine war mir peinlich.',
      ],
      column: ['Wie an der Kasse: schön hintereinander.', 'Eine Lampe reicht dann für uns beide.'],
      leftOf: [
        'Links im Regal steht immer das Günstige.',
        'So kam ich an der Kasse immer schneller dran.',
      ],
      rightOf: [
        'Rechts steht der Preis. Den will ich sehen.',
        'Der Stuhl hatte dort weniger Kratzer.',
      ],
      closer: ['Bei mir spart Tageslicht am meisten.', 'Ich habe das ausgehandelt. Hart.'],
      between: ['Drei nehmen, zwei bezahlen.', 'So hole ich zwei Vergleichsangebote ein.'],
      back: [
        'Die Restposten stehen immer hinten.',
        'Im Supermarkt greife ich auch immer nach hinten.',
      ],
      apart: ['Da werde ich ständig um Kleingeld gebeten.', 'Abstand kostet nichts.'],
      diagonal: [
        'Abkürzungen schonen die Schuhsohlen.',
        'Schräg geschnitten sieht das Brot nach mehr aus.',
      ],
    },
    chantal: {
      window: [
        'Ich predige Wohlbefinden, also fange ich damit an.',
        'Schwierige Gespräche gehen besser mit Aussicht.',
      ],
      noWindow: [
        'Bewerber sollen mich nicht schon von draußen einschätzen.',
        'Ich beobachte lieber Menschen als Wolken.',
      ],
      corner: [
        'Mitarbeitergespräche brauchen Diskretion.',
        'Das ist meine Wohlfühlzone. Steht im Leitbild.',
      ],
      noCorner: [
        'Niemand soll sich ausgegrenzt fühlen. Auch ich nicht.',
        'Ich will nahbar wirken.',
      ],
      wall: [
        'Da hängt das Plakat mit dem Adler und dem Wort „Teamgeist“.',
        'Ein stabiles Umfeld ist wichtig.',
      ],
      object: [
        'Dort zeigt sich der wahre Charakter der Leute.',
        'Das fördert den informellen Austausch.',
      ],
      noObject: [
        'Dort entstehen die meisten Konflikte.',
        'Ich habe da eine Grenze gesetzt. Für mich.',
      ],
      count: ['Das ist laut Studie die ideale Teamgröße.', 'So bleibt es ein geschützter Rahmen.'],
      next: [
        'Wir arbeiten an unserer Beziehungsebene.',
        'Das war ein Ergebnis der Teamaufstellung.',
      ],
      notNext: ['Wir sind noch in der Mediation.', 'Ich kenne die Personalakte.'],
      row: ['Flache Hierarchien, gerade Reihen.', 'Damit wir uns auf Augenhöhe begegnen.'],
      notRow: [
        'Das Vertrauensspiel ging schief. Buchstäblich.',
        'Etwas Abstand tut uns im Prozess gut.',
      ],
      column: ['Ich stärke anderen gern den Rücken.', 'Wir arbeiten an klarer Kommunikation.'],
      leftOf: ['Im Stuhlkreis hat das auch funktioniert.', 'Das Herz sitzt links.'],
      rightOf: ['Ich will auch mal die rechte Hand sein.', 'Das fühlt sich für mich stimmig an.'],
      closer: [
        'Ich gebe das Licht dann als Feedback weiter.',
        'Selbstfürsorge. Es gibt einen Flyer dazu.',
      ],
      between: ['Ich moderiere.', 'Die beiden brauchen einen sicheren Raum. Mich.'],
      back: [
        'Gute Führung lässt anderen den Vortritt.',
        'Von dort spüre ich die Stimmung im Raum.',
      ],
      apart: ['Wir respektieren unsere Komfortzonen.', 'Das hat die Mediatorin empfohlen.'],
      diagonal: [
        'Über Eck redet es sich weniger konfrontativ.',
        'Das nimmt den Druck aus dem Blickkontakt.',
      ],
    },
    timo: {
      window: [
        'Natürliches Licht verdoppelt meine Reichweite.',
        'Ich brauche einen Hintergrund für Storys.',
      ],
      noWindow: [
        'Gegenlicht ruiniert mein Personal Branding.',
        'Outdoor ist gerade nicht unser Kanal.',
      ],
      corner: ['Ich nenne es „Creative Corner“.', 'Nische ist das neue Mainstream.'],
      noCorner: ['Ich denke out of the box, nicht in der Ecke.', 'Da habe ich null Sichtbarkeit.'],
      wall: [
        'Ich brauche Fläche für 200 Klebezettel.',
        'Da kommt der Slogan hin. Er ist noch in der Findung.',
      ],
      object: ['Das ist ein echter Touchpoint.', 'Dort ist der meiste Traffic.'],
      noObject: ['Das zahlt nicht auf meine Marke ein.', 'Die Zielgruppe dort ist schwierig.'],
      count: ['Das kam im A/B-Test am besten an.', 'Mehr Follower brauche ich offline nicht.'],
      next: ['Wir planen eine Kooperation.', 'Da entsteht Synergie. Ich spüre sie.'],
      notNext: ['Dort hat man meinen Newsletter abbestellt.', 'Unsere Vibes sind nicht aligned.'],
      row: ['Wir sind eine Kampagne.', 'Gemeinsam sind wir ein Banner.'],
      notRow: [
        'Dort hat man „Werbung“ zu mir gesagt.',
        'Zwei Marken in einer Zeile verwässern beide.',
      ],
      column: ['Ich denke vertikal. Hochformat gewinnt.', 'Das ist unser Funnel.'],
      leftOf: [
        'Beim Wischen kommt links zuerst.',
        'Das Logo gehört nach links. Und ich bin das Logo.',
      ],
      rightOf: ['Rechts sitzt der Kaufen-Knopf.', 'Der Trend geht klar nach rechts.'],
      closer: [
        'Golden Hour ist bei mir Arbeitszeit.',
        'Ich bin näher am Markt. Der ist da draußen.',
      ],
      between: ['Ich bin die Schnittmenge.', 'Sandwich-Content läuft gerade super.'],
      back: ['Backstage entsteht der wahre Content.', 'Ich glaube an den Long Tail.'],
      apart: ['Unsere Marken brauchen klare Abgrenzung.', 'Dort wird jedes Selfie gecrasht.'],
      diagonal: ['Schräg ist mein Markenkern.', 'Von da ist mein Kamerawinkel perfekt.'],
    },
    svetlana: {
      window: [
        'Bei Tageslicht steigt meine Leistung um 4,2 Prozent.',
        'Ich vergleiche Wetter und Prognose. Die Abweichung ist enorm.',
      ],
      noWindow: ['Aussicht hat keine Kennzahl.', 'Ich habe die Taubenkosten berechnet. Nein.'],
      corner: [
        'Nur zwei offene Flanken. Das senkt das Risiko.',
        'Minimale Störung, maximaler Ertrag.',
      ],
      noCorner: ['Randwerte verzerren den Durchschnitt.', 'Ich bin kein Ausreißer.'],
      wall: [
        'Mein Diagramm ist inzwischen zwei Meter lang.',
        'Wände schwanken nicht. Das schätze ich.',
      ],
      object: ['Der Nutzen übersteigt die Kosten.', 'Ich erhebe dort eine Strichliste.'],
      noObject: ['Das ist ein Kostentreiber.', 'Die Statistik dort ist erschütternd.'],
      count: [
        'Das ist das Optimum. Ich habe eine Tabelle.',
        'Jede andere Zahl erkläre ich euch im Quartalsbericht.',
      ],
      next: ['Dort liefert man Zahlen, bevor ich frage.', 'Unsere Tabellen sind verknüpft.'],
      notNext: ['„Ungefähr“ ist keine Zahl.', 'Zu viele Abweichungen vom Plan.'],
      row: ['Zeilenweise lässt sich besser auswerten.', 'Das ergibt eine saubere Datenreihe.'],
      notRow: ['Dort hat man meine Formel überschrieben.', 'Ich will keine Korrelation nahelegen.'],
      column: ['Gleiche Spalte, gleiche Einheit.', 'Sonst muss ich transponieren.'],
      leftOf: ['Die Zeitachse beginnt bei mir.', 'Spalte A bin ich.'],
      rightOf: ['Ergebnisse stehen rechts.', 'Nach rechts werden meine Prognosen besser.'],
      closer: ['Mein Bedarf an Lux ist dokumentiert.', 'Ich habe es priorisiert. Nach mir.'],
      between: ['Ich bin der Median.', 'Zwei Vergleichswerte sind das Minimum.'],
      back: ['Unterm Strich sitzt man dort am besten.', 'Die Fußzeile wird unterschätzt.'],
      apart: ['Der Effekt des Abstands ist signifikant.', 'Zu viele Störgrößen in der Umgebung.'],
      diagonal: ['So verläuft auch meine Trendlinie.', 'Die Hauptdiagonale ist die wichtigste.'],
    },
    horst: {
      window: [
        'Der Griff klemmt. Nur ich weiß, wie.',
        'Einer muss ja sehen, wer auf dem Rasen parkt.',
      ],
      noWindow: [
        'Das zieht. Ich weiß es, ich habe es eingebaut.',
        'Dann soll ich sie wieder putzen.',
      ],
      corner: ['Da steht meine Leiter gut.', 'In der Ecke hält das Haus am besten.'],
      noCorner: [
        'Die ist nicht rechtwinklig. Ich habe nachgemessen.',
        'Da tropft es. Aber das behalten wir für uns.',
      ],
      wall: [
        'Tragende Wand. Wir tragen beide viel.',
        'Ich will hören, ob die Leitung wieder klopft.',
      ],
      object: ['Das hält nur, wenn ich daneben sitze.', 'Einmal draufhauen, dann geht es wieder.'],
      noObject: [
        'Ich habe Pause. Das weiß das Ding aber nicht.',
        'Das repariere ich nicht noch mal.',
      ],
      count: [
        'Drei Schrauben, zwei Dübel und so viele Kollegen.',
        'Mehr hält der Boden nicht aus. Spaß. Hoffe ich.',
      ],
      next: ['Dort bringt man mir den Schraubenzieher zurück.', 'Wir schweigen gut zusammen.'],
      notNext: [
        'Dort wird die Heizung heimlich verstellt.',
        'Mein guter Zollstock. Zerbrochen. Kein Wort.',
      ],
      row: [
        'Die Tische habe ich mit der Wasserwaage ausgerichtet.',
        'Dann muss ich nur eine Reihe wischen.',
      ],
      notRow: ['Da wackelt der Tisch, und ich bin schuld.', 'Fahrrad im Treppenhaus. Zweimal.'],
      column: ['Im Lot ist im Lot.', 'Die Kabel liegen da schon richtig.'],
      leftOf: [
        'Linksrum ist auf. Das merke ich mir so.',
        'Mein Schlüsselbund hängt auf der Seite.',
      ],
      rightOf: ['Rechtsrum ist fest.', 'Der Werkzeugkasten steht sonst im Weg.'],
      closer: [
        'Ich muss lüften. Fünf Minuten, Stoßlüftung.',
        'Ich will mein Rasenstück im Auge behalten.',
      ],
      between: ['Ich bin der Dübel.', 'Zwischen zwei Leuten zieht es nicht.'],
      back: ['Da hört mich keiner schnarchen.', 'Da ist der Sicherungskasten nicht weit.'],
      apart: ['Da fliegen Späne. Und Worte.', 'Meine Leiter braucht Platz zum Umfallen.'],
      diagonal: [
        'Eine Strebe setzt man auch schräg. Das hält.',
        'Der Boden ist schief, das gleicht sich aus.',
      ],
    },
    mei: {
      window: [
        'Man sagte mir, draußen sei die Grafik gut.',
        'Ich will beim Kompilieren irgendwo hinschauen.',
      ],
      noWindow: ['Ich nutze nur den Dunkelmodus.', 'Da draußen sind Bugs. Echte.'],
      corner: [
        'Zwei Nachbarn weniger, zwei Schnittstellen weniger.',
        'Ecken sind Randfälle. Die mag ich.',
      ],
      noCorner: ['Randfälle machen immer Ärger.', 'Da gibt es keinen Ausweg aus der Schleife.'],
      wall: [
        'Da kann ich den Kopf anlehnen. Oder dagegenschlagen.',
        'Das ist mein fester Rand von null Pixeln.',
      ],
      object: [
        'Das ist eine Abhängigkeit. Ich kann nichts dafür.',
        'Es funktioniert so. Bitte nicht anfassen.',
      ],
      noObject: [
        'Bekannter Fehler, wird nicht behoben.',
        'Da habe ich Herzrasen bekommen. Siehe Ticket 418.',
      ],
      count: ['Alles andere wirft eine Ausnahme.', 'Das ist fest einprogrammiert.'],
      next: [
        'Wir programmieren im Paar. Meistens schweigend.',
        'Dort versteht man Kopfhörer als „bitte nicht stören“.',
      ],
      notNext: ['„Ist doch nur ein Knopf.“', 'Direkt auf main gepusht. An einem Freitag.'],
      row: ['Eine Zeile reicht für uns beide.', 'Wir laufen dann synchron.'],
      notRow: ['Neue Zeile, neues Glück.', 'Tabs gegen Leerzeichen. Es wurde persönlich.'],
      column: ['Sauber eingerückt.', 'Untereinander ist besser lesbar.'],
      leftOf: ['Ich beginne bei null.', 'Links steht die Variable.'],
      rightOf: [
        'Mein Semikolon steht auch rechts.',
        'Rechts vom Gleichheitszeichen passiert die Arbeit.',
      ],
      closer: ['Meine Gummiente will raussehen.', 'Meine Priorität ist höher. Steht im Code.'],
      between: ['Ich bin die Schnittstelle.', 'In Klammern fühle ich mich sicher.'],
      back: ['Ich arbeite lieber im Hintergrund.', 'Dort läuft mein Prozess ungestört.'],
      apart: ['Ich will keine Seiteneffekte.', 'Isoliert laufe ich stabiler.'],
      diagonal: [
        'Um eins daneben, in beide Richtungen. Klassiker.',
        'So sieht auch ein Schrägstrich aus.',
      ],
    },
    renate: {
      window: [
        'Ich will meinen Kräutern beim Wachsen zusehen.',
        'Beschlagene Scheiben sind für mich Heimat.',
      ],
      noWindow: [
        'Bei Zugluft fällt jedes Soufflé zusammen.',
        'Sonst klopft der Lieferant wieder an die Scheibe.',
      ],
      corner: [
        'Da stehen die Reste. Von wem, sage ich nicht.',
        'In der Ecke hält sich die Wärme. Wie im Ofen.',
      ],
      noCorner: [
        'Bei der Lasagne brennt die Ecke immer zuerst an.',
        'Ich brauche Platz zum Rühren.',
      ],
      wall: ['Da hängen meine Kellen. Nach Größe.', 'Ein Regal für 40 Gewürze braucht Halt.'],
      object: [
        'Da probiert immer jemand, was ich mitbringe.',
        'Das gehört für mich zur Grundausstattung.',
      ],
      noObject: [
        'Daneben schmeckt alles nach nichts.',
        'Hygienevorschrift. Fragt lieber nicht nach.',
      ],
      count: ['So viele Teller kann ich auf einmal tragen.', 'Für so viele reicht der Nachtisch.'],
      next: [
        'Von dort kommen die Teller immer leer zurück.',
        'Dort gibt es ehrliches Lob. Und Nachschlag.',
      ],
      notNext: [
        'Da wurde nachgesalzen. Ungekostet.',
        '„Soll das so aussehen?“ Über meinen Auflauf!',
      ],
      row: ['So reiche ich die Schüsseln durch.', 'Anstehen will gelernt sein.'],
      notRow: ['Da drängelt sich mittags jemand vor.', 'Dort kam Ketchup auf mein Risotto.'],
      column: [
        'Die Essensausgabe läuft immer geradeaus.',
        'So landet das Brötchen genau in der Hand.',
      ],
      leftOf: ['Links steht die Suppe, und mit der fängt alles an.', 'Die Gabel liegt auch links.'],
      rightOf: ['Rechts gibt es den Nachtisch.', 'Ich rühre immer rechtsherum.'],
      closer: ['Mein Schnittlauch hat sich beschwert.', 'Dampf muss abziehen können.'],
      between: ['Zwei Teller, eine Kelle.', 'Dann werden beide satt.'],
      back: [
        'Hinten im Kühlschrank stehen die besten Sachen.',
        'Der Nachtisch kommt auch zum Schluss.',
      ],
      apart: [
        'Bohneneintopf. Mehr muss ich nicht sagen.',
        'Dort wird mein Essen fotografiert, bis es kalt ist.',
      ],
      diagonal: ['Karotten schneide ich auch schräg.', 'So zieht der Duft genau richtig vorbei.'],
    },
    juergen: {
      window: ['Ich übe schon mal, aufs Meer zu schauen.', 'Vorbräunen. Für später.'],
      noWindow: [
        'Sonst sehe ich den ganzen Tag, was ich verpasse.',
        'Sonnenbrand bekomme ich noch früh genug.',
      ],
      corner: [
        'Da passt der Liegestuhl genau hinein.',
        'Noch 212 Tage. So lange bleibe ich da sitzen.',
      ],
      noCorner: [
        'Aus Ecken kommt man schlecht weg. Und ich will weg.',
        'Da staubt man ein. Ich habe noch was vor.',
      ],
      wall: [
        'Für meine Strichliste. Wie im Gefängnis.',
        'Da hänge ich die Postkarten auf. Alle von mir.',
      ],
      object: [
        'Das geht auch bald in Rente. So was verbindet.',
        'Wir haben hier zusammen angefangen.',
      ],
      noObject: [
        'Das fasse ich vor der Rente nicht mehr an.',
        'Dafür müsste ich mich noch einarbeiten.',
      ],
      count: ['So viele Abschiedskarten genügen mir.', 'So viele passen in mein Boot.'],
      next: ['Dort fragt niemand nach meinen Projekten.', 'Wir zählen zusammen rückwärts.'],
      notNext: [
        'Dort wollte man einen Fünfjahresplan von mir.',
        '„Kannst du das noch übernehmen?“ Nein.',
      ],
      row: [
        'Handtücher legt man auch in einer Reihe aus.',
        'Für die Polonaise an meinem letzten Tag.',
      ],
      notRow: ['Da redet jemand von Überstunden.', 'Dort heißt es ständig „langfristig“.'],
      column: [
        'Der kürzeste Weg in den Feierabend ist gerade.',
        'So reichen wir uns die Sonnencreme.',
      ],
      leftOf: ['Am Strand war links immer mehr Platz.', 'Ich mache hier alles nur noch mit links.'],
      rightOf: ['Im Kalender liegt die Freiheit rechts.', 'Rechts ist die Ausfahrt.'],
      closer: [
        'Ich höre fast schon das Meer. Oder die Autobahn.',
        'Als Erster am Buffet, als Erster im Licht.',
      ],
      between: [
        'Wie eine Hängematte: zwei Pfosten, und ich hänge durch.',
        'Zwei Vertretungen. Ich lerne sie schon an.',
      ],
      back: ['Von hinten schleicht es sich leichter in den Urlaub.', 'Ich lasse es ausklingen.'],
      apart: [
        'Dort macht man noch Karriere. Das ist ansteckend.',
        'Mein Hemd ist dort zu laut. Heißt es.',
      ],
      diagonal: [
        'Die beste Einstellung für jeden Liegestuhl.',
        'Ich bin sowieso nur noch halb da.',
      ],
    },
    priya: {
      window: ['Ich behalte im Blick, wer hereinschaut.', 'Ich darf nicht sagen, warum.'],
      noWindow: ['Da kann ja jeder mitlesen.', 'Die Taube hat keine Einwilligung unterschrieben.'],
      corner: ['Da liest niemand über meine Schulter mit.', 'Den Grund habe ich geschwärzt.'],
      noCorner: ['In der Ecke sucht man immer zuerst.', 'Mir fehlt da der zweite Fluchtweg.'],
      wall: [
        'Eine Seite ist dann schon mal geschützt.',
        'Dahinter ist niemand. Ich habe geklopft.',
      ],
      object: ['Ich prüfe, was es über uns speichert.', 'Das ist der einzige Zeuge, der schweigt.'],
      noObject: ['Das weiß schon zu viel.', 'Da liegt immer etwas Vertrauliches herum.'],
      count: ['Mehr Angaben mache ich dazu nicht.', 'So viele Einwilligungen liegen mir vor.'],
      next: [
        'Dort liest man das Kleingedruckte. Freiwillig.',
        'Wir haben eine Vereinbarung. Sie ist geheim.',
      ],
      notNext: ['Dort klickt man immer auf „Alle akzeptieren“.', '„Allen antworten.“ Mit Anhang.'],
      row: ['Meine Geheimnisse bleiben in der Reihe.', 'Dann weiß ich, wer was weitersagt.'],
      notRow: ['Da wird laut telefoniert. Mit Nachnamen.', 'Zwischen uns steht eine Datenpanne.'],
      column: [
        'Ich sehe nur Hinterköpfe. Das ist anonym genug.',
        'Kurze Meldewege. Für alle Fälle.',
      ],
      leftOf: ['Links steht der Name, und den schwärze ich.', 'Das bleibt bitte unter uns.'],
      rightOf: ['Rechts oben steht „vertraulich“.', 'Ich kenne meine Rechte.'],
      closer: [
        'Gegen das Licht sieht man, was ich geschwärzt habe.',
        'Transparenz ist mir wichtig. Ausnahmsweise.',
      ],
      between: [
        'Ich trenne Daten, die nicht zusammengehören.',
        'Keiner erfährt von mir etwas über den anderen.',
      ],
      back: ['Da hat niemand Einblick.', 'Akten gehören nach ganz hinten.'],
      apart: [
        'Das ist der Mindestabstand zu meinem Bildschirm.',
        'Von dort kam die Rundmail mit allen Geburtstagen.',
      ],
      diagonal: [
        'Meine Blickschutzfolie wirkt nur schräg.',
        'Über Eck liest es sich schlechter mit.',
      ],
    },
    torben: {
      window: ['Ich denke in Horizonten.', 'Helikopterblick. Den berechne ich extra.'],
      noWindow: ['Visionen habe ich auch ohne Himmel.', 'Da sieht man mein Taxi warten.'],
      corner: ['Eckpunkte sind mein Geschäft.', 'Von dort präsentiere ich in alle Richtungen.'],
      noCorner: ['Ich sehe da keinen Hebel.', 'Ecken sind ineffizient. Siehe Folie 48.'],
      wall: [
        'Mein Flipchart braucht Halt. Meine These auch.',
        'Ich brauche Platz für ein Organigramm ohne euch.',
      ],
      object: [
        'So etwas nenne ich einen Quick Win.',
        'Ich analysiere den Prozess. Seit vier Jahren.',
      ],
      noObject: [
        'Das wollte ich eigentlich einsparen.',
        'Kein Kerngeschäft. Das würde ich auslagern.',
      ],
      count: ['Das ist die ideale Führungsspanne.', 'Das hat der Benchmark ergeben.'],
      next: [
        'Ich hole die Leute gern da ab, wo sie sitzen.',
        'Dort leiht man mir die Uhr, und ich sage, wie spät es ist.',
      ],
      notNext: [
        'Dort hat jemand nach Ergebnissen gefragt.',
        '„Und was machen Sie hier eigentlich?“ Frechheit.',
      ],
      row: ['Ich will alle auf eine Linie bringen.', 'Das nennt sich Wertschöpfungskette.'],
      notRow: [
        'Da sitzt der Widerstand gegen den Wandel.',
        'Dort hat jemand mein Flipchart bekritzelt.',
      ],
      column: ['Das ist eine Säule meiner Strategie.', 'Ich denke in Silos. Aber agil.'],
      leftOf: [
        'Links steht der Ist-Zustand, und der bezahlt mich.',
        'Ich setze am Anfang der Prozesskette an.',
      ],
      rightOf: ['Rechts steht der Soll-Zustand.', 'Alle Pfeile auf meinen Folien zeigen dorthin.'],
      closer: ['Ich bin nur bis März hier. Seit vier Jahren.', 'Ich liefere die Außensicht.'],
      between: [
        'Ich sitze gern zwischen den Stühlen. Zum Tagessatz.',
        'Das ergibt zwei Interviews und eine Folie.',
      ],
      back: [
        'Von hinten sehen Folien am besten aus.',
        'Da fällt nicht auf, dass ich noch hier bin.',
      ],
      apart: ['Distanz ist mein Produkt.', 'Dort hat jemand meinen Tagessatz ausgerechnet.'],
      diagonal: ['Das ist eine Matrixorganisation.', 'Um die Ecke gedacht, direkt abgerechnet.'],
    },
    olaf: {
      window: [
        'Tageslicht am Arbeitsplatz. Steht in der Verordnung.',
        'Ich will sehen, ob draußen jemand streikt.',
      ],
      noWindow: ['Blendung ist meldepflichtig.', 'Von dort hat mich die Gegenseite kommen sehen.'],
      corner: ['Von dort lässt sich jede Sitzung aussitzen.', 'Eine Ecke ist auch ein Standpunkt.'],
      noCorner: [
        'In die Ecke drängen lasse ich mich nicht.',
        'Da hört man meine Zwischenrufe schlechter.',
      ],
      wall: ['Da kommt das Schwarze Brett hin.', 'Da lehnen meine Transparente.'],
      object: ['Das ist mitbestimmungspflichtig.', 'Das haben wir damals hart erkämpft.'],
      noObject: [
        'Dagegen habe ich Widerspruch eingelegt.',
        'Dazu läuft noch ein Einigungsverfahren.',
      ],
      count: ['Damit sind wir beschlussfähig.', 'So steht es in Anlage 7.'],
      next: ['Wir duzen uns seit dem großen Streik.', 'Dort wurde ich gewählt. Einstimmig.'],
      notNext: [
        'Dort wurde in der Pause gearbeitet. Freiwillig!',
        'Wir verhandeln noch. Seit 2011.',
      ],
      row: ['Solidarität beginnt in der Reihe.', 'Für die Menschenkette.'],
      notRow: [
        'Dort hat man meinen Aushang abgehängt.',
        'Das wäre eine Verschlechterung. Lehne ich ab.',
      ],
      column: [
        'Ich stehe hinter der Belegschaft. Oder davor.',
        'Klare Linie, auch in Tarifsachen.',
      ],
      leftOf: ['Ich sitze traditionell links.', 'Mein Herz schlägt da auch.'],
      rightOf: [
        'Wer von links kommt, muss auch mal ausgleichen.',
        'Rechts halte ich den Ordner. Der wiegt sechs Kilo.',
      ],
      closer: ['Das regelt die Betriebszugehörigkeit.', 'Frischluft für die Pfeife. Sie ist leer.'],
      between: ['Ich schlichte. Notfalls bis Mitternacht.', 'Zwei Parteien, ein Kompromiss.'],
      back: ['Einer muss ja die Nachhut bilden.', 'Das letzte Wort habe ich gern.'],
      apart: ['Abstand ist Arbeitsschutz.', 'Dort fiel das Wort „Überstunden“. Laut.'],
      diagonal: ['Das ist der Kompromiss vom Kompromiss.', 'Paragrafen sind auch nicht gerade.'],
    },
    fatou: {
      window: [
        'Ich prüfe gern, was im Licht besteht.',
        'Aussicht auf Erfolg. Das wollte ich immer mal sagen.',
      ],
      noWindow: ['Dort könnte man uns zusammen sehen.', 'Da gibt es zu viele Zeugen.'],
      corner: ['Dort schließe ich alles aus. Auch die Haftung.', 'Das haben Sie nicht von mir.'],
      noCorner: ['Ich lasse mich ungern festsetzen.', 'Von dort gibt es keinen Rechtsweg.'],
      wall: ['Rückendeckung, schriftlich wäre mir lieber.', 'Eine Wand sagt nie gegen mich aus.'],
      object: ['Das ist mein gutes Recht. Fast sicher.', 'Das ist Beweisstück A.'],
      noObject: ['Dazu äußere ich mich nicht.', 'Da läuft ein Verfahren. Mehr darf ich nicht.'],
      count: ['Siehe Vertrag, Seite 31, Fußnote 4.', 'Mehr Zeugen brauche ich nicht.'],
      next: ['Wir haben einen Vergleich geschlossen.', 'Dort unterschreibt man, ohne zu fragen.'],
      notNext: ['Ich bin befangen.', 'Dort sagt man „mündlich reicht doch“.'],
      row: ['Gleiches Recht für alle in der Reihe.', 'Dann muss ich Akten nur weiterschieben.'],
      notRow: ['Einspruch.', 'Die Gegenseite sitzt nicht neben mir.'],
      column: ['Klare Verhältnisse, klare Linie.', 'So kann ich unauffällig nicken.'],
      leftOf: [
        'Links wird abgeheftet, rechts wird gestritten.',
        'Von links liest sich jeder Vertrag besser.',
      ],
      rightOf: [
        'Rechts. Der Name meiner Abteilung sagt alles.',
        'Unterschrieben wird rechts unten.',
      ],
      closer: ['Ich hatte das zuerst beantragt.', 'Damit nichts im Dunkeln bleibt. Vorläufig.'],
      between: ['Ich vertrete beide Seiten. Das ist heikel.', 'Vertraglich bin ich das „und“.'],
      back: [
        'Das Kleingedruckte steht immer hinten.',
        'Von dort legt es sich leichter Berufung ein.',
      ],
      apart: [
        'Es gibt eine Verfügung. Ich habe sie geschrieben.',
        'Dort wird mitgeschrieben. Von mir gelernt.',
      ],
      diagonal: ['Ein Schlupfloch ist selten gerade.', 'Um die Ecke gedacht ist halb gewonnen.'],
    },
    leif: {
      window: ['Dann spare ich das Deckenlicht.', 'Ich zähle Vögel. Für die Wissenschaft.'],
      noWindow: ['Die Würmer mögen kein Licht.', 'Wegen der Dämmung. Mütze habe ich schon.'],
      corner: ['Da stört niemand den Kompost.', 'In der Ecke passt mein Fahrrad.'],
      noCorner: [
        'Da steht die Luft. Die Würmer merken das.',
        'Ich brauche einen Kreislauf, keine Ecke.',
      ],
      wall: ['Da ziehe ich ein Moosbeet hoch.', 'Dort hängt mein Rad am Haken.'],
      object: ['Das ist gebraucht, das mag ich.', 'Ich messe, was das verbraucht.'],
      noObject: ['Die Ökobilanz ist ein Trauerspiel.', 'Das brummt. Die Würmer brauchen Ruhe.'],
      count: [
        'So viele Leute heizen einen Platz von allein.',
        'Der Kompost reicht genau für so viele.',
      ],
      next: ['Wir teilen uns eine Brotdose.', 'Dort bekomme ich die Apfelreste.'],
      notNext: ['Dort trinkt man aus Pappbechern. Täglich.', 'Inlandsflug. Für ein Mittagessen.'],
      row: ['Reihenpflanzung hat sich bewährt.', 'Wir bilden eine Fahrradkolonne.'],
      notRow: ['Dort steht der Heizlüfter.', 'Mischkultur braucht Abstand.'],
      column: ['Kurze Wege, wenig Emissionen.', 'Im Windschatten spart man 30 Prozent.'],
      leftOf: [
        'Links ist der Radweg. Bei mir zumindest.',
        'Das Wurmfutter kommt immer nach links.',
      ],
      rightOf: [
        'Rechts steigt man vom Rad schlechter ab. Ich übe.',
        'Rechts vor links gilt auch für Würmer.',
      ],
      closer: ['Meine Kresse wächst in diese Richtung.', 'Solarenergie. Ich lade mich selbst auf.'],
      between: [
        'Drei Leute sind schon eine Fahrgemeinschaft.',
        'Ich bin der Kompost. Aus zwei Resten wird etwas.',
      ],
      back: [
        'Da ist es kühl und dunkel. Perfekt für die Kiste.',
        'Hinten auf dem Tandem ist es am schönsten.',
      ],
      apart: [
        'Der Geruch ist natürlich. Wirklich.',
        'Ich wurde gebeten, die Kiste zu verschieben.',
      ],
      diagonal: ['Ein Zickzack schont den Boden.', 'So wächst auch der Efeu.'],
    },
    beate: {
      window: ['Da sehe ich, wer blass ist.', 'Einmal in die Ferne schauen. Alle 20 Minuten.'],
      noWindow: [
        'Ich habe mein eigenes Licht. Am Kopf.',
        'Zugluft. Und dann heißt es wieder: der Nacken.',
      ],
      corner: ['Der Ball rollt mir da nicht weg.', 'Dort kann man sich diskret frei machen.'],
      noCorner: ['Da kann man die Arme nicht kreisen.', 'Der Ball prallt in Ecken so komisch ab.'],
      wall: ['Für Liegestütze im Stehen. Zehn Stück. Jetzt.', 'Da kommt die Sehtafel hin.'],
      object: ['Da kommen alle vorbei. Und keiner sitzt gerade.', 'Das sind 40 gesunde Schritte.'],
      noObject: [
        'Davon bekommen die Leute Rücken.',
        'Da habe ich schon zweimal Erste Hilfe geleistet.',
      ],
      count: [
        'So viele Rücken kann ich gleichzeitig retten.',
        'Für mehr reichen die Pflaster nicht.',
      ],
      next: ['Diese Haltung muss ich im Auge behalten.', 'Dort macht man mit. Fast ohne Stöhnen.'],
      notNext: [
        'Dort atmet man falsch. Und zwar laut.',
        'Dort hat jemand meinen Ball aufgestochen.',
      ],
      row: ['Alle zusammen, und strecken!', 'Reihenuntersuchung.'],
      notRow: ['Dort niest man in die Hand.', 'Dort wird im Sitzen gesessen. Den ganzen Tag.'],
      column: [
        'Ich achte auf die Wirbelsäule. Von hinten geht das gut.',
        'Schultern locker, Blick geradeaus.',
      ],
      leftOf: ['Links bitte einmal tief einatmen.', 'Links trage ich das Stethoskop.'],
      rightOf: ['Rechts wird geimpft.', 'Mein Ball hat einen Rechtsdrall.'],
      closer: ['Sie sitzen falsch. Alle.', 'Licht hebt die Stimmung. Ärztlich halbwegs belegt.'],
      between: ['Zwei Patienten, zwei Hände.', 'Stabile Seitenlage, beidseitig.'],
      back: [
        'Von dort sehe ich jeden krummen Rücken.',
        'Ich bin nur die Vertretung, ich halte mich zurück.',
      ],
      apart: [
        'Das ist ansteckend. Ich sage nicht, was.',
        'Beim Armkreisen brauche ich zwei Meter.',
      ],
      diagonal: ['Schräge Dehnung ist die beste.', 'So schaue ich in den Hals, ohne zu fragen.'],
    },
  },
  /* What everyone says at certain moments, see remarks.ts. nextToKevin: when they land next to him,
     and what Kevin says when he lands next to somebody. It must not sound as if the desk were wrong. */
  moments: {
    kevin: {
      monday: 'Der Feueralarm war ich. Aber diesmal aus Versehen.',
      friday: 'Ich habe allen geantwortet. Allen. Schönes Wochenende!',
      solved: [
        'Ich habe auch geholfen. Ich habe nichts angefasst.',
        'Stark! Was genau haben wir gemacht?',
      ],
      nextToKevin: 'Hurra, Gesellschaft! Ich habe meine Blockflöte dabei.',
    },
    gisela: {
      monday: 'Für das Wochenende fehlt mir noch ein Beleg.',
      friday: 'Mir fehlen 3 Cent. Niemand geht nach Hause.',
      solved: [
        'Geht auf. Ich rechne trotzdem noch mal nach.',
        'Null Differenz. Mir ist ganz warm geworden.',
      ],
      nextToKevin: 'Er hat meinen Taschenrechner gefragt, wie es ihm geht.',
    },
    yusuf: {
      monday: 'Am Wochenende ist nichts abgestürzt. Verdächtig.',
      friday: 'Freitags fasse ich nichts an. Nicht mal die Maus.',
      solved: [
        'Läuft. Ich mache schnell eine Kopie davon.',
        'Ich habe nichts gemacht, und plötzlich ging es.',
      ],
      nextToKevin: 'Sein Passwort ist „Passwort“. Er hat es mir vorgesungen.',
    },
    ingrid: {
      monday: 'Ich weiß schon, was ihr am Wochenende gemacht habt.',
      friday: 'Ab 15 Uhr bin ich nur noch ein Anrufbeantworter.',
      solved: [
        'In fünf Minuten wissen es alle. Ich telefoniere schon.',
        'Ich habe es ja gleich gesagt. Nur eben nicht euch.',
      ],
      nextToKevin: 'Er meldet sich am Telefon mit „Wer da?“.',
    },
    bjoern: {
      monday: 'Ich habe den Montag heute schon dreimal verkauft.',
      friday: 'Das Wochenende ist so gut wie unterschrieben.',
      solved: ['Das war Teamarbeit. Vor allem meine.', 'Ich hätte euch das auch teurer verkauft.'],
      nextToKevin: 'Er hat meinem besten Kunden die Wahrheit gesagt.',
    },
    aylin: {
      monday: 'Montag ist kein Tag. Montag ist ein Grauton.',
      friday: 'Die Datei heißt „final_final_7“. Schönes Wochenende.',
      solved: [
        'Endlich mal ein Entwurf ohne Korrekturschleife.',
        'Das rahme ich mir ein. Mit viel Rand.',
      ],
      nextToKevin: 'Er hat meinem Logo ein Gesicht gemalt. Es zwinkert.',
    },
    dieter: {
      monday: 'Montage gibt es nur im 52er-Pack. Ohne Rückgabe.',
      friday: 'Zwei Tage frei, und das ohne Aufpreis.',
      solved: [
        'Und das Ganze ohne Versandkosten!',
        'Gute Arbeit. Dafür gibt es drei Prozent Skonto.',
      ],
      nextToKevin: 'Er hat 500 Luftschlangen bestellt. Per Express!',
    },
    chantal: {
      monday: 'Wir starten mit einer Runde: Welches Wetter bist du?',
      friday: 'Loslassen ist auch eine Kompetenz. Bis Montag.',
      solved: [
        'Ich bin stolz auf uns. Das kommt in die Akte.',
        'Wer mag, darf jetzt klatschen. Achtsam.',
      ],
      nextToKevin: 'Im Feedbackgespräch hat er mir eine Drei gegeben.',
    },
    timo: {
      monday: 'Der Montag braucht dringend ein Rebranding.',
      friday: 'Das Wochenende ist mein stärkstes Format.',
      solved: [
        'Das geht viral. Mindestens bis in den Flur.',
        'Kann das noch mal jemand in Zeitlupe machen?',
      ],
      nextToKevin: 'Er hat mehr Likes als ich. Für ein Foto von Toast.',
    },
    svetlana: {
      monday: '14,3 Prozent aller Tage sind Montage. Gefühlt 40.',
      friday: 'Die Arbeitslust sinkt seit 11 Uhr exponentiell.',
      solved: [
        '100 Prozent. Das hatte ich nicht prognostiziert.',
        'Ich habe kurz gelächelt. Bitte nicht ins Protokoll.',
      ],
      nextToKevin: 'Er hat meine Zahlen nach Schönheit sortiert.',
    },
    horst: {
      monday: 'Die Heizung hatte Wochenende. Ich nicht.',
      friday: 'Um vier mache ich das Licht aus. Egal, wer noch da ist.',
      solved: ['Sitzt, wackelt und hat Luft.', 'Passt. Und ganz ohne Hammer. Respekt.'],
      nextToKevin: 'Den Kleber habe ich schon mal weggeschlossen.',
    },
    mei: {
      monday: 'Ich fahre noch hoch. Bitte nicht ausschalten.',
      friday: 'Nur noch ein kleines Update, dann Feierabend. Haha.',
      solved: [
        'Auf meinem Rechner ging es schon gestern.',
        'Alle Tests sind grün. Ich traue der Sache nicht.',
      ],
      nextToKevin: 'Er drückt auf alles, was blinkt. Guter Tester.',
    },
    renate: {
      monday: 'Montags gibt es Auflauf. Also Freitag mit Käse drüber.',
      friday: 'Vegetarisch ist der Fisch, wenn man nicht fragt.',
      solved: ['Darauf eine Kelle extra!', 'Alles gar, nichts angebrannt.'],
      nextToKevin: 'Er wollte das Rezept für mein Leitungswasser.',
    },
    juergen: {
      monday: 'Neues Projekt? Schön. Schickt mir eine Postkarte.',
      friday: 'Für euch ist Freitag. Für mich ist Generalprobe.',
      solved: [
        'Schön. Dann kann ich ja jetzt gehen.',
        'So etwas habe ich früher auch gemacht. Vor 1995.',
      ],
      nextToKevin: 'Er fragt, ob es zu meiner Zeit schon Farben gab.',
    },
    priya: {
      monday: 'Mein Wochenende? Dazu liegt keine Einwilligung vor.',
      friday: 'Meine Pläne fürs Wochenende sind verschlüsselt.',
      solved: ['Ich freue mich. Anonym.', 'Gut gemacht. Bitte sofort wieder vergessen.'],
      nextToKevin: 'Er hat mir sein Tagebuch vorgelesen. Ungeschwärzt.',
    },
    torben: {
      monday: 'Ich habe den Montag analysiert. Er kommt zu früh.',
      friday: 'Das ist kein Feierabend, das ist eine Skalierungspause.',
      solved: [
        'Ich habe das Problem gelöst. Es heißt jetzt Potenzial.',
        'Genau das stand auf meiner Folie. Auf der leeren.',
      ],
      nextToKevin: 'Er fragt ständig „Warum?“. Das ist eigentlich mein Beruf.',
    },
    olaf: {
      monday: 'Ich streike nicht. Ich sitze nur sehr grundsätzlich.',
      friday: 'Freitag ab eins macht jeder seins. Das ist Tarifrecht.',
      solved: [
        'Einstimmig angenommen. Ich bin fast enttäuscht.',
        'Das feiern wir. Während der Arbeitszeit.',
      ],
      nextToKevin: 'Er will für mehr Gummibärchen streiken. Ich prüfe das.',
    },
    fatou: {
      monday: 'Den Montag fechte ich an. Formfehler.',
      friday: 'Das Wochenende ist hiermit rechtskräftig.',
      solved: ['Ich sage ja. Mit elf Fußnoten.', 'Die Beweislage ist eindeutig. Wie langweilig.'],
      nextToKevin: 'Er hat alles gestanden. Ich hatte nur Hallo gesagt.',
    },
    leif: {
      monday: 'Die Würmer hatten auch ein schönes Wochenende.',
      friday: 'Am Wochenende schalte ich ganz ab. Kein Stand-by.',
      solved: [
        'Und das ganz ohne Papier. Ich bin gerührt.',
        'So viel gute Energie, und keiner speichert sie.',
      ],
      nextToKevin: 'Er hat den Würmern Namen gegeben. Sie hören schon darauf.',
    },
    beate: {
      monday: 'Guten Morgen! Ich habe Ihren Rücken bis hierher gehört.',
      friday: 'Das Wochenende bitte zweimal täglich, nach dem Essen.',
      solved: [
        'Puls normal, Stimmung erhöht. So soll das sein.',
        'Sehr gut. Und jetzt alle einmal ausatmen.',
      ],
      nextToKevin: 'Er ist kerngesund. Ich verstehe es auch nicht.',
    },
  },
};
export default jokes;
