const path = require('node:path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');

module.exports = (_, argv) => {
  const production = argv.mode === 'production';

  return {
    entry: './src/main.js',
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'assets/[name].[contenthash:8].js',
      publicPath: 'auto',
      clean: true,
    },
    devtool: production ? false : 'source-map',
    module: {
      rules: [
        { test: /\.scss$/i, use: [MiniCssExtractPlugin.loader, 'css-loader', 'sass-loader'] },
        { test: /\.css$/i, use: [MiniCssExtractPlugin.loader, 'css-loader'] },
        {
          test: /\.woff2?$/i,
          type: 'asset/resource',
          generator: { filename: 'assets/fonts/[name].[contenthash:8][ext]' },
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({ template: './src/index.html', favicon: './src/favicon.svg' }),
      new MiniCssExtractPlugin({ filename: 'assets/[name].[contenthash:8].css' }),
    ],
    optimization: { minimizer: ['...', new CssMinimizerPlugin()] },
    devServer: { host: '127.0.0.1', port: 8080, hot: true, open: false },
  };
};
