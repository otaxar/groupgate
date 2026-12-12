import React from 'react';
import { Link, withRouter } from 'react-router-dom';
import { Menu, Icon } from 'semantic-ui-react';

class NavBar2 extends React.Component {
  constructor(props){
    super(props)
    this.state = {
      activeItem: localStorage.getItem( 'selectedMenu2' ) || 'myprofile',
    }
    this.handleItemClick = this.handleItemClick.bind(this)
    this.handleSignOut = this.handleSignOut.bind(this)
  }

  componentWillReceiveProps(nextProps){
    if(nextProps.activeItem !== this.props.activeItem){
        this.setState({ activeItem: nextProps.activeItem} );
    }
  }

  handleItemClick = (e, { name }) => {
      this.setState({ activeItem: name })
      localStorage.setItem( 'selectedMenu2', name )
  }

  handleSignOut = event => {
    event.preventDefault();
    this.props.onSignOut();
  }

  render(){
    const { activeItem } = this.state
    const { userId, basicInfo, ratings } = this.props
    
    // Safely extract email and rating info from basicInfo and ratings
    const email = basicInfo ? basicInfo.email : userId
    const username = basicInfo ? basicInfo.username : userId
    const totalRating = (ratings && ratings.length > 0) 
      ? (ratings.reduce((sum, r) => sum + (r.avg || 0), 0) / ratings.length).toFixed(1)
      : 0
    const numOfVotes = ratings ? ratings.length : 0

    if (userId) {
      // Authenticated user - show full menu
      const email = basicInfo ? basicInfo.email : ''
      const username = basicInfo ? basicInfo.username : ''
      return (
        <Menu pointing secondary color='blue'>
          <Menu.Item>
            <h2>GroupGate</h2>
          </Menu.Item>
          <Menu.Item as={ Link } name='otherusers' exact to='otherusers'
                    active={activeItem === 'otherusers'}
                    onClick={this.handleItemClick}>
            <Icon name='user circle' size='large' /> Other Users
          </Menu.Item>
          <Menu.Item as={ Link } name='groups' exact to='groups'
                    active={activeItem === 'groups'}
                    onClick={this.handleItemClick}>
            <Icon name='users' size='large' /> Groups
          </Menu.Item>
          <Menu.Item as={ Link } name='myprofile' exact to='myprofile'
                    active={activeItem === 'myprofile'}
                    onClick={this.handleItemClick}>
            <Icon name='id card outline' size='large' /> My Profile
          </Menu.Item>
          <Menu.Item as={ Link } name='invitations'
                    exact to='invitations'
                    active={activeItem === 'invitations'}
                    onClick={this.handleItemClick}>
            <Icon name='mail outline' size='large' /> Invitations
          </Menu.Item>
          
          <Menu.Menu position='right'>
            <Menu.Item color='blue'>
              <Icon name='user' fitted color='blue' /> {username || email} ( {totalRating} % | {numOfVotes} ratings)
            </Menu.Item>
            <Menu.Item name='logout' icon='sign out' active={activeItem === 'logout'}
                    onClick={this.handleSignOut} />
          </Menu.Menu>
        </Menu>
      )
    } else {
      // Unauthenticated - show minimal menu
      return (
        <Menu pointing secondary>
          <Menu.Item as={ Link } name='home' exact to=''
                    active={activeItem === 'home'} onClick={this.handleItemClick}>
            <h2>GroupGate</h2>
          </Menu.Item>
          <Menu.Item position='right' as={ Link } name='signin' exact to='sign_in'
                    active={activeItem === 'signin'} onClick={this.handleItemClick}>
            Sign In
          </Menu.Item>
          <Menu.Item as={ Link } name='signup' exact to='sign_up'
                    active={activeItem === 'signup'} onClick={this.handleItemClick}>
            Sign Up
          </Menu.Item>
        </Menu>
      )
    }
  }
}

export default withRouter(NavBar2);
