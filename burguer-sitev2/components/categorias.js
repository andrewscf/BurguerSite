import AdicionarBurguer from './AdicionarBurguer'
import AdicionarDog from './AdicionarDog'
import AdicionarPorcao from './AdicionarPorcao'
import AdicionarX from './AdicionarX'

// Cada categoria do cardápio: de onde vêm os dados, as imagens e a tela de personalização.
// Usado pela lista de produtos e pelos "Mais pedidos" da home.
export const CATEGORIAS = {
  burguer: { titulo: 'Burguers', dados: 'burguer', imagens: 'Burguer', minutos: 20, Adicionar: AdicionarBurguer },
  dog: { titulo: 'Hot Dogs', dados: 'dogs', imagens: 'Dogs', minutos: 10, Adicionar: AdicionarDog },
  xis: { titulo: 'Xis', dados: 'xis', imagens: 'Xis', minutos: 20, Adicionar: AdicionarX },
  porcao: { titulo: 'Porções', dados: 'porcao', imagens: 'Porcao', minutos: 20, Adicionar: AdicionarPorcao },
}
