import { Component, signal } from '@angular/core';
import { RouterOutlet, } from '@angular/router';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('memory-game');
  randomImg: any[] = [];
  shuffleTime: number = 1;
  playername: string = "";
  showGame: boolean = false;
  showCards: boolean = false;
  gameStarted: boolean = false;
  flippedCards: any[] = [];
  matchedPairs: number = 0;
  moves: number = 0;
  ranking: any[] = [];
  showRanking: boolean = false;
  
  img: any[] = [
    'cardsDeck/armadillo1.png', 'cardsDeck/armadillo1.png', 
    'cardsDeck/búfal1.png', 'cardsDeck/búfal1.png', 
    'cardsDeck/gat1.png', 'cardsDeck/gat1.png', 
    'cardsDeck/linx1.png', 'cardsDeck/linx1.png',
    'cardsDeck/mofeta1.png', 'cardsDeck/mofeta1.png', 
    'cardsDeck/ós_rentador1.png', 'cardsDeck/ós_rentador1.png', 
    'cardsDeck/ós1.png', 'cardsDeck/ós1.png', 
    'cardsDeck/ovella1.png', 'cardsDeck/ovella1.png', 
    'cardsDeck/tigre1.png', 'cardsDeck/tigre1.png', 
    'cardsDeck/tortuga1.png', 'cardsDeck/tortuga1.png'
  ];


  
  async startGame(){
    this.randomImg = this.shuffleCards([...this.img]);
    this.showGame = true;
    this.showCards = true;
    this.gameStarted = false;
    this.matchedPairs = 0;
    this.moves = 0;
    this.flippedCards = [];

    // crear array de cartes
    this.randomImg = this.randomImg.map((image, index) => ({
      id: index,
      image: image,
      flipped: true,
      matched : false
    }));

    // mostrar cartes x segons
    await this.sleep(5000);

    this.showCards = false;
    this.gameStarted = true;
    this.flippAllCards(false);
  }

  public flippAllCards(flipped : boolean){
    this.randomImg.forEach(card => {
      if(!card.matched){
        card.flipped = flipped;
      }
    });
  }

  public endgame(){
    this.gameStarted = false;
    this.saveToRanking();
  }

 public async onCardClick(card: any) {
  // Si el joc no ha començat, la carta ja està girada, o ja està emparellada → sortir
  if (!this.gameStarted || card.flipped || card.matched) {
    return;
  }

  // Si ja hi ha dues cartes girades esperant comparació → no permetre clicar més
  if (this.flippedCards.length >= 2) {
    return;
  }

  // Girar la carta seleccionada
  card.flipped = true;
  this.flippedCards.push(card);

  // Si hi ha dues cartes, fer la comparació
  if (this.flippedCards.length === 2) {
    this.moves++;

    const [card1, card2] = this.flippedCards;

    // Si són iguals
    if (card1.image === card2.image) {
      card1.matched = true;
      card2.matched = true;
      this.matchedPairs++;
      this.flippedCards = [];

      // Si ja hem trobat totes les parelles
      if (this.matchedPairs === this.img.length / 2) {
        this.endgame();
      }
    } else {
      // Si no són iguals, esperem un segon i les tornem a girar
      this.gameStarted = false; // ❗️Bloquejar clics mentre esperem
      await this.sleep(1000);
      card1.flipped = false;
      card2.flipped = false;
      this.flippedCards = [];
      this.gameStarted = true; // ✅ Tornar a permetre clics
    }
  }
}


 
  private saveToRanking(){
    const gameResult = {
      playerName : this.playername,
      moves : this.moves,
      shuffleTime : this.shuffleTime,
      date : new Date().toLocaleDateString()
    };

    const existingRanking = localStorage.getItem('memoryRanking');
    let ranking = existingRanking ? JSON.parse(existingRanking) : []; //transformar el objecte JSON del localstorage en un array iterable

    ranking.push(gameResult);
    ranking.sort((a : any, b: any) => a.moves - b.moves);

    localStorage.setItem('memoryRanking', JSON.stringify(ranking));
    this.ranking = ranking;

  }



  public showRankingView(){
      const existingRanking = localStorage.getItem('memoryRanking');
      this.ranking = existingRanking ? JSON.parse(existingRanking): [];
      this.showRanking = true;
      this.showGame = false;

  }


  public newGame(){
    this.showGame = false;
    this.showRanking = false;
    this.playername = "";
    this.shuffleTime = 1;
    this.randomImg = [];

  }


public shuffleCards(img: any[]) {
    // Aplicar el barrejat el nombre de vegades seleccionat
    for (let times = 0; times < this.shuffleTime; times++) {
      for (let i = img.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [img[i], img[j]] = [img[j], img[i]];
      }
    }
    return img;
  }

  async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
